---
title: "Authenticated DAST with OWASP ZAP in Azure DevOps"
summary: "An Azure DevOps pipeline that signs in to Microsoft Entra ID as an app registration, then runs OWASP ZAP against protected backend APIs using the OpenAPI spec as its scan plan."
result: "Protected APIs scanned on every run, no human login"
categories: ["Security", "CI/CD"]
tags: ["OWASP ZAP", "Azure DevOps", "Entra ID", "OAuth 2.0", "OpenAPI", "DAST"]
role: "DevSecOps Engineer"
year: 2026
order: 3
live: ""
repo: ""
cover:
  sketch:
    boxes:
      - {
          id: "vg",
          x: 200,
          y: 30,
          w: 190,
          h: 80,
          title: "Variable group",
          sub: "client id + secret",
        }
      - {
          id: "en",
          x: 15,
          y: 185,
          w: 165,
          h: 85,
          title: "Entra ID",
          sub: "app registration",
        }
      - {
          id: "tk",
          x: 220,
          y: 185,
          w: 150,
          h: 85,
          title: "Get token",
          sub: "client credentials",
        }
      - {
          id: "zp",
          x: 420,
          y: 185,
          w: 160,
          h: 85,
          title: "OWASP ZAP",
          sub: "Bearer token",
          style: "highlight",
        }
      - {
          id: "ap",
          x: 625,
          y: 185,
          w: 160,
          h: 85,
          title: "Protected API",
          sub: "/api/dashboard",
        }
      - {
          id: "sw",
          x: 420,
          y: 30,
          w: 160,
          h: 80,
          title: "swagger.json",
          sub: "every endpoint",
        }
      - {
          id: "rp",
          x: 420,
          y: 345,
          w: 160,
          h: 75,
          title: "Reports",
          sub: "HTML + JSON",
        }
    arrows:
      - { from: "vg", to: "tk" }
      - { from: "en", to: "tk", label: "token" }
      - { from: "tk", to: "zp" }
      - { from: "sw", to: "zp" }
      - { from: "zp", to: "ap", label: "scan" }
      - { from: "zp", to: "rp" }
    notes:
      - { x: 15, y: 400, text: "no user, no MFA, no crawling", to: [100, 274] }
      - { x: 620, y: 400, text: "fails on HIGH", to: [585, 380] }
---

## The problem

Dynamic testing (DAST) attacks a running application the way an outsider would. It finds what static analysis can't see: missing security headers, insecure cookies, misconfigured TLS, and how the app really behaves at runtime.

There was a catch. The backend APIs are not public. Every endpoint sits behind **Microsoft Entra ID**, and user accounts require **multi-factor authentication**. That left the existing scans almost blind:

- **Without a valid identity**, the scanner gets redirected to the login page and the report has nothing useful about the API.
- **Crawling can't get past MFA.** ZAP's crawler imitates a person clicking through the site, and the session stops at the second factor. Keeping a human in the loop on every pipeline run isn't automation.

The result was DAST that only covered the login pages, and none of the backend where the data lives.

## The approach

Two ideas solve both problems.

**1. Authenticate as a machine, not as a person.** Each application already has an **App Registration** in Entra ID. The pipeline uses the **OAuth 2.0 client credentials flow**: it signs in with the app's client ID and secret, and gets a short-lived **Bearer access token** with no user, no session and no MFA prompt. ZAP then adds that token to every request, so it reaches protected endpoints the way a legitimate client would.

**2. Replace crawling with the API's own map.** The APIs are already documented with **OpenAPI (Swagger)**. That file lists every endpoint, method and parameter. Given to ZAP's **Automation Framework**, it becomes a complete scan plan, faster than crawling and covering 100% of documented endpoints.

The design fits the existing identity model. It reuses the app registrations and the secrets already kept in Azure DevOps **variable groups**, so it adds no new identity and no new place to manage secrets.

The cover image of this page shows the whole flow, from the variable group to the published reports.

## Building it

To prove it end to end, I built a small demo application with an OAuth 2.0 / OpenID Connect login through Entra ID and a protected `/api/dashboard` endpoint. I containerised it, deployed it on AKS and exposed it over HTTPS on my own domain.

![The demo app's OpenAPI documentation listing the auth endpoints, /api/me and /api/dashboard](/images/projects/authenticated-dast/openapi.png "The demo API's OpenAPI documentation: the endpoints ZAP needs to test")

**First, a scan without a token.** As expected, ZAP got only redirects to the login page for `/api/dashboard`. That confirmed authentication was required to get meaningful results.

### 1. Keep the app's credentials in a variable group

The app registration's client ID, client secret and tenant ID live in an Azure DevOps **variable group**, with every value marked secret. The pipeline loads the group at start-up.

![Azure DevOps variable group holding ENTRA_CLIENT_ID, ENTRA_CLIENT_SECRET and ENTRA_TENANT_ID as secrets](/images/projects/authenticated-dast/variable-group.png "The variable group: app registration credentials stored as secrets")

```yaml title="azure-pipelines.yml"
variables:
  - group: REGISTRATION-APP-1 # ENTRA_CLIENT_ID, ENTRA_CLIENT_SECRET, ENTRA_TENANT_ID
  - name: TARGET
    value: "https://<demo-app-domain>"
```

### 2. Get a Bearer token with client credentials

A Bash step calls the Entra ID token endpoint, checks the answer and fails the pipeline with a clear error if anything is wrong:

```bash title="Fetch Bearer token via App Registration"
RESPONSE=$(curl -s -X POST \
  "https://login.microsoftonline.com/$(ENTRA_TENANT_ID)/oauth2/v2.0/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=$(ENTRA_CLIENT_ID)" \
  -d "client_secret=$(ENTRA_CLIENT_SECRET)" \
  -d "scope=api://$(ENTRA_CLIENT_ID)/.default" \
  -d "grant_type=client_credentials")

TOKEN=$(echo "$RESPONSE" | jq -r '.access_token')

if [ "$TOKEN" = "null" ] || [ -z "$TOKEN" ]; then
  ERROR=$(echo "$RESPONSE" | jq -r '.error_description // .error // "unknown"')
  echo "##[error]Token exchange failed: $ERROR"
  exit 1
fi

# Hand the token to later steps as a secret: Azure DevOps masks it in every log
echo "##vso[task.setvariable variable=BEARER_TOKEN;isSecret=true]$TOKEN"
```

Before scanning, a quick probe confirms the token really opens the protected endpoint:

```bash title="Check the token against the protected API"
HTTP=$(curl -sk -o /dev/null -w "%{http_code}" \
  --connect-timeout 5 --max-time 15 \
  -H "Authorization: Bearer $BEARER_TOKEN" \
  "$(TARGET)/api/dashboard")

echo "Backend probe: HTTP $HTTP"
if [ "$HTTP" != "200" ] && [ "$HTTP" != "403" ]; then
  echo "##[error]Backend unreachable or token rejected"
  exit 1
fi
```

### 3. Turn the Swagger UI into a `swagger.json`

The demo app publishes its OpenAPI document inside `swagger-ui-init.js`, not as a plain JSON file. A small Python step in the pipeline extracts it:

```bash title="Extract Swagger JSON"
curl -s "$TARGET/api-docs/swagger-ui-init.js" -o swagger-ui-init.js

python3 << 'PY'
import re, json

with open("swagger-ui-init.js", encoding="utf-8") as f:
    js = f.read()

match = re.search(r'"swaggerDoc"\s*:\s*({.*?})\s*,\s*"customOptions"', js, re.DOTALL)
if not match:
    raise Exception("swaggerDoc not found")

with open("swagger.json", "w", encoding="utf-8") as f:
    json.dump(json.loads(match.group(1)), f, indent=2)
print("swagger.json generated")
PY
```

### 4. Run ZAP with the token and the OpenAPI plan

The ZAP **Automation Framework** plan imports the OpenAPI file as its list of targets:

```yaml title="automation.yaml (excerpt)"
env:
  contexts:
    - name: backend
      urls:
        - https://<demo-app-domain>
  parameters:
    failOnError: true
    failOnWarning: false
    progressToStdout: true

jobs:
  - type: openapi # 1. import every endpoint from the spec
    parameters:
      apiFile: /zap/wrk/swagger.json
      context: backend
      targetUrl: https://<demo-app-domain>
  # 2. then the active scan and the HTML/JSON report jobs
```

ZAP runs in its official container. Its **replacer** rule adds the `Authorization: Bearer …` header to every request it sends:

```bash title="Run ZAP authenticated scan"
docker run --user root --rm \
  -v "$(Build.SourcesDirectory)":/zap/wrk:rw \
  ghcr.io/zaproxy/zaproxy:stable zap.sh -cmd \
  -config "replacer.full_list(0).description=BearerAuth" \
  -config "replacer.full_list(0).enabled=true" \
  -config "replacer.full_list(0).matchtype=REQ_HEADER" \
  -config "replacer.full_list(0).matchstr=Authorization" \
  -config "replacer.full_list(0).replacement=Bearer $BEARER_TOKEN" \
  -autorun /zap/wrk/automation.yaml
```

### 5. Publish the reports

Both reports are published as pipeline artifacts. `condition: always()` keeps them even when the scan fails, which is exactly when you need them:

```yaml title="azure-pipelines.yml"
- task: PublishBuildArtifacts@1
  displayName: "Publish ZAP HTML report"
  condition: always()
  inputs:
    pathToPublish: "$(Build.SourcesDirectory)/zap-report.html"
    artifactName: "zap-report-html"

- task: PublishBuildArtifacts@1
  displayName: "Publish ZAP JSON report"
  condition: always()
  inputs:
    pathToPublish: "$(Build.SourcesDirectory)/zap-report.json"
    artifactName: "zap-report-json"
```

![Pipeline artifacts: zap-report-html and zap-report-json](/images/projects/authenticated-dast/artifacts.png "Every run publishes the HTML and JSON reports")

## The result

**The protected endpoints are now in scope.** Where the unauthenticated scan only saw redirects, the authenticated scan reached `/api/dashboard` and reported findings on it:

![ZAP finding on the protected /api/dashboard endpoint](/images/projects/authenticated-dast/zap-protected-endpoint.png "A finding on /api/dashboard, which the unauthenticated scan never reached")

The demo run found **11 types of issues**: no high, 2 medium, 5 low and 4 informational. Among them were a missing or incomplete Content Security Policy, a cookie with `SameSite=None`, no HSTS header, a missing `X-Content-Type-Options` header, and the server version leaking in a response header. These are real, fixable hardening issues.

![ZAP summary: 0 high, 2 medium, 5 low, 4 informational](/images/projects/authenticated-dast/zap-summary.png "Summary of alerts by risk level")

![ZAP alerts table and the detail of a CSP finding](/images/projects/authenticated-dast/zap-alerts.png "Each alert with its risk, the affected URLs and the evidence")

In summary:

- **Backend APIs behind Entra ID are tested automatically**, with no user account, no MFA prompt and no human in the loop.
- **Complete, repeatable coverage** from the OpenAPI spec instead of crawling.
- **No new secrets to manage**: the scan reuses the app registration and the variable group, and the token is masked in every log.
- **Traceable results**: HTML and JSON reports on every run, and the pipeline can stop a release when a **high** severity issue appears.

## What's next: drop the client secret

The client credentials flow still relies on a stored secret. The next step is **workload identity federation**: the pipeline gets an ID token from Azure DevOps, Entra ID trusts it through a federated credential, and no secret is stored anywhere. This is the same keyless approach I used for Azure deployments.

![Workload identity federation: the pipeline task requests an ID token from Azure DevOps, logs in to Entra ID with it, gets an access token and uses it on Azure](/images/projects/authenticated-dast/workload-identity-federation.png "Workload identity federation between Azure DevOps and Entra ID. Diagram: Microsoft Learn")

Two other improvements are planned: exporting ZAP results as **SARIF**, so findings show up next to code scanning results in Azure DevOps, and adding **fuzzing** to widen what each scan covers.
