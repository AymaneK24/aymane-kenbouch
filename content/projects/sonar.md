---
title: "SonarQube Server on AKS: an enterprise-scale proof of concept"
summary: "A self-hosted SonarQube Server deployment on Azure Kubernetes Service, designed for enterprise scale: private networking, SSO with Entra ID, an RBAC framework, a costed Azure architecture and a configuration that can be rebuilt quickly after a disaster."
result: "Production-grade SonarQube with SSO, live on my own domain"
categories: ["Security", "Kubernetes", "CI/CD"]
tags:
  [
    "SonarQube",
    "AKS",
    "Helm",
    "Terraform",
    "Entra ID SSO",
    "Gateway API",
    "PostgreSQL",
    "ISO 27001",
  ]
stack:
  - { name: "SonarQube", does: "The self-hosted SonarQube Server under test." }
  - { name: "AKS", does: "Runs SonarQube with persistent volumes on Premium SSD v2." }
  - { name: "Helm", does: "Installs and configures SonarQube in a repeatable way." }
  - { name: "Terraform", does: "The private network, cluster and database, rebuilt quickly after a disaster." }
  - { name: "Entra ID SSO", does: "Single sign-on and the RBAC groups for teams." }
  - { name: "Gateway API", does: "Envoy Gateway and an HTTPRoute in front of SonarQube." }
  - { name: "PostgreSQL", does: "The database, reached over Private Link." }
  - { name: "ISO 27001", does: "The access model and documentation follow its controls." }
role: "DevSecOps Engineer"
year: 2026
order: 1
live: ""
repo: ""
cover:
  image: "/images/projects/sonarqube-poc/cover.png"
  alt: "Architecture of SonarQube Server on AKS: Envoy Gateway, HTTPRoute, Service, the SonarQube deployment with persistent volumes, a ConfigMap and Secret, NetworkPolicy, PostgreSQL over Private Link and Premium SSD v2 storage"
---

## The problem

Code with no static analysis (SAST) reaches production with its vulnerabilities, secrets and bugs still in it. They get found late, if at all, when they cost the most to fix. Before choosing a SAST platform for a large engineering organisation, two questions needed real answers, not vendor slides:

1. **How big is the code base, really?** SonarQube Enterprise is priced by lines of code.
2. **What does it take to run SonarQube Server ourselves, at enterprise scale?** That means architecture, security, identity, cost and recovery.

## Sizing: benchmarking lines of code

SonarSource licences its Enterprise editions by the number of **lines of code (LOC)** analysed, and counts them by precise rules. Test code, excluded files, unsupported languages, comments and blank lines don't count. For each project, only its **largest branch** is counted.

I ran SonarSource's official open-source LOC counting script across every repository, grouped the results by project family, and mapped the total (several million LOC) against the official price tiers. That gave a defensible licence tier with room to grow, instead of a guess.

## The proof of concept: SonarQube Server on AKS

To evaluate the self-hosted option properly, I built a complete, production-style deployment of **SonarQube Server** on **Azure Kubernetes Service**. I ran it on my own domain, **sonar.aymanekenbouch.online**, so every part (networking, TLS, SSO, permissions) was tested end to end on a real public address.

The architecture is the cover image of this page. From the user to the data:

- **Users** reach SonarQube over HTTPS at the domain name. Traffic enters through an Azure edge endpoint, then **Azure Private Link** and an **internal load balancer**, so the cluster itself has no public IP.
- An **Envoy Gateway** implements the **Kubernetes Gateway API**. An **HTTPRoute** sends traffic to the SonarQube **Service** on port 9000.
- SonarQube runs as a **Deployment** in its own **sonarqube** namespace. Its settings come from a **ConfigMap** and its credentials from a **Secret**. A **NetworkPolicy** limits who can talk to it.
- Data lives outside the pod. The database is **Azure Database for PostgreSQL Flexible Server**, reached over **Private Link**. The persistent volumes for `data`, `extensions` and `logs` sit on **Azure Disk Premium SSD v2**.
- Images are pulled from a **container registry**.

### Performance

- **Sized to SonarSource's production minimums**: 4 vCPU, 8 GB of RAM and 30 GB of expandable disk for the SonarQube pod.
- **Storage chosen for Elasticsearch.** SonarQube's embedded Elasticsearch needs full POSIX file semantics and fast disks. I compared the Azure options:

| Criteria                    | Azure Managed Disk | Azure Blob Storage | Azure Files  |
| --------------------------- | ------------------ | ------------------ | ------------ |
| POSIX compliance            | Full               | No                 | Limited      |
| Elasticsearch compatibility | Certified          | Incompatible       | Incompatible |

**Azure Managed Disk, Premium SSD v2**, through the `managed-csi` storage class, was the only sound choice. It also lets performance be sized separately from capacity.

- **Database connection pooling** tuned for concurrent analyses (see the configuration below).
- **PostgreSQL on the General Purpose tier** (D2ds_v5), the tier recommended for production workloads.

### Security

- **No public exposure**: Private Link and an internal load balancer at the edge, and Private Link between the cluster and the database.
- **Network isolation inside the cluster** with a dedicated namespace and a NetworkPolicy.
- **Secrets kept out of configuration**: database credentials and sensitive values live in Kubernetes Secrets, never in the Helm values file or in Git.
- **TLS end to end**, with a fixed server base URL so links and SSO redirects stay correct.

### Single sign-on with Microsoft Entra ID

Login goes through **SAML 2.0 with Microsoft Entra ID**. I registered SonarQube as an enterprise application in Entra ID, mapped the SAML claims (email for the login, name for the display name), and enabled the SAML provider in SonarQube. Users get a **"Log in with SAML"** button, and accounts are created on their first login.

![The SonarQube login page on sonar.aymanekenbouch.online with Log in with SAML](/images/projects/sonarqube-poc/sso-login.jpg "SonarQube on my own domain, with SAML single sign-on")

SonarQube's built-in SAML test confirmed the integration: the claims arrive and map to the right SonarQube user fields.

![SonarQube's SAML authentication test showing success and the attribute mappings](/images/projects/sonarqube-poc/saml-test.png "The SAML test: success, with the claims mapped to login, name and email (personal details hidden)")

### An RBAC framework for many teams

With internal teams and external vendors on the same instance, access has to be designed, not granted one person at a time. I wrote an RBAC framework built on four ideas:

1. **Roles map to groups, never to people.** Each role is a SonarQube group: platform admins, governance, security, management, and for each team a _tech leads_ group and a _developers_ group. Joining or leaving a team is a group change in the identity provider.
2. **Few global permissions.** Only the platform admins can administer the system, quality profiles and quality gates. The governance group can read audit logs through the API. External teams get **no global permissions at all**.
3. **Permission templates by project key.** Each team's projects follow a key pattern, such as `team-a-.*`, and a permission template matches that pattern automatically. Every new project starts with the right permissions, and one vendor can never see another vendor's code.

| Group           | Browse | See source | Administer issues | Review hotspots | Execute analysis |
| --------------- | ------ | ---------- | ----------------- | --------------- | ---------------- |
| Platform admins | ✓      | ✓          | ✓                 | ✓               | ✓                |
| Security        | ✓      | ✓          | —                 | ✓               | —                |
| Team tech leads | ✓      | ✓          | ✓                 | —               | ✓                |
| Team developers | ✓      | ✓          | —                 | —               | ✓                |
| Other teams     | —      | —          | —                 | —               | —                |

4. **Portfolios for management.** Managers get aggregated **portfolios** (one global, one per team) showing risk, reliability and LOC consumption, without technical noise.

## Cost of the Azure resources

I priced every Azure resource the self-hosted option needs. The database is the main fixed cost:

| Azure Database for PostgreSQL Flexible Server (D2ds_v5) | Monthly (USD) | Yearly (USD) |
| ------------------------------------------------------- | ------------- | ------------ |
| Pay as you go                                           | 129.94        | 1,559.28     |
| 1-year reservation                                      | 78.00         | 936.00       |
| 3-year reservation                                      | 52.01         | 624.12       |

With a 1-year reservation (flexible enough to scale up) plus 32 GiB of storage at 44.16 USD a year, the database comes to **about 980 USD a year**. The infrastructure outside the cluster totals **about 1,030 USD a year**, plus the AKS compute the pod runs on.

The study also counted the costs that don't show up on the Azure bill. The Enterprise licence includes two extra staging instances, so there are three instances to patch and upgrade. Databases need to stay in sync, outbound traffic is charged, and the team spends time running the platform instead of improving pipelines. Those costs belong in the decision as much as the licence price.

## Built to be rebuilt: disaster recovery

The whole setup is code, so recovering from a disaster means re-applying it, not rebuilding by hand:

- **Terraform** describes the Azure side: the AKS cluster, the PostgreSQL Flexible Server, the Private Link endpoints, networking and storage.
- **Helm** deploys SonarQube from the official chart, with every setting in one versioned `values.yaml`.
- **Data lives outside the pod**, on a managed database with its own backups and on managed disks, so the cluster itself can be replaced.

Here is the core of that `values.yaml`. Every property follows SonarQube's official documentation, and the database credentials and SAML certificate come from Kubernetes Secrets:

```yaml title="values.yaml (excerpt)"
sonarProperties:
  # General
  sonar.multi-quality-mode.enabled: true
  sonar.notifications.delay: 60
  sonar.core.serverBaseURL: "https://sonar.aymanekenbouch.online"
  sonar.qualitygate.ignoreSmallChanges: true
  sonar.dbcleaner.weeksBeforeDeletingAllSnapshots: 260 # keep 5 years of history

  # Database connection pool
  sonar.jdbc.maxActive: 60
  sonar.jdbc.maxIdle: 20
  sonar.jdbc.minIdle: 5
  sonar.jdbc.maxWait: 5000

  # Web server
  sonar.web.port: 9000
  sonar.web.context: /
  sonar.web.sessionTimeoutInMinutes: 60

  # SAML single sign-on with Microsoft Entra ID
  sonar.auth.saml.enabled: true
  sonar.auth.saml.applicationId: "sonar.aymanekenbouch.online"
  sonar.auth.saml.providerName: "SAML"
  sonar.auth.saml.providerId: "https://sts.windows.net/<tenant-id>/"
  sonar.auth.saml.loginUrl: "https://login.microsoftonline.com/<tenant-id>/saml2"
  sonar.auth.saml.user.login: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"
  sonar.auth.saml.user.name: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"
  # sonar.auth.saml.certificate.secured is injected from a Kubernetes Secret
```

```bash title="Terminal"
terraform apply                       # recreate the Azure infrastructure
helm upgrade --install sonarqube sonarqube/sonarqube \
  --namespace sonarqube --create-namespace -f values.yaml
```

## Rolling it into CI/CD

The analysis is only useful if it runs on every change and can stop a bad one, so the integration was designed around the existing branching model.

**The starting point.** Developers, internal and external, worked on `feature/*` branches and merged into `develop`, which deployed automatically to DEV. From there, `release/x.y.z` went to PREPROD and `main` to PROD, with tech lead and manager approvals. No static analysis ran anywhere along the way.

![The development workflow before: feature branches into develop, release and main, with no code analysis](/images/projects/sonarqube-poc/workflow-current.png "Before: four environments, approvals, but no static analysis")

**The new workflow** adds an analysis and a quality gate at three points:

![The new workflow: a PR_DEV stage with a SonarQube scan and quality gate before merging into develop, plus scans on develop and main](/images/projects/sonarqube-poc/workflow-target.png "After: every pull request is scanned and gated before it can merge")

- **On every pull request** to `develop`, a dedicated `PR_DEV` stage runs the analysis. If the **quality gate** fails, the pipeline fails and the **branch policy** blocks the merge. Using a separate stage avoids triggering a second deployment during PR validation.
- **On `develop`**, continuous analysis tracks vulnerabilities and technical debt over time, and catches regressions caused by merges.
- **On `main`**, a **non-blocking** analysis keeps a record of the security and quality state of what is deployed.
- **No direct pushes** to protected branches: changes go through pull requests, with a supervised exception for emergencies.

The `PR_DEV` stage runs only for pull requests, and waits for the quality gate before it finishes:

```yaml title="azure-pipelines.yml (simplified)"
- stage: PR_DEV
  displayName: "PR_DEV"
  condition: and(eq(variables['Build.Reason'], 'PullRequest'),
    eq(variables['System.PullRequest.TargetBranch'], 'refs/heads/develop'))
  jobs:
    - job: sonar_scan
      steps:
        - checkout: self
          fetchDepth: 0
        - task: SonarQubePrepare@7
          inputs:
            SonarQube: "sonarqube-service-connection"
            scannerMode: "cli"
            configMode: "manual"
            cliProjectKey: "$(Build.Repository.Name)"
            extraProperties: |
              sonar.qualitygate.wait=true
        - task: SonarQubeAnalyze@7
        - task: SonarQubePublish@7

- stage: DEV
  condition: and(ne(variables['Build.Reason'], 'PullRequest'),
    eq(variables['Build.SourceBranch'], 'refs/heads/develop'))
```

The **branch policy** on `develop` makes that pipeline a required check, so a pull request cannot be completed until the analysis passes:

![Branch policy on develop with Build Validation required](/images/projects/sonarqube-poc/branch-policy.png "Build Validation: the analysis must pass before a pull request can merge")

Each trigger runs only the stage it needs. A pull request runs `PR_DEV` alone, and the merge then runs `DEV`:

![Pipeline runs: PR_DEV alone for a pull request, then DEV alone after the merge](/images/projects/sonarqube-poc/pipeline-stages.png "Top: a pull request runs only PR_DEV. Bottom: the merge runs DEV")

Adoption is planned in steps: prerequisites and access, a **pilot project**, then a first wave across all projects and a second wave focused on feedback and tuning. A RACI matrix makes every role's responsibilities clear.

## Improving quality step by step, in line with ISO 27001

- **Phase 1: new code only.** Following _Clean as You Code_, the quality gate checks only new code, so old technical debt doesn't block releases while new vulnerabilities are stopped right away.
- **Phase 2: all code.** Once projects mature, the gate extends to the whole code base.
- **Quality profiles evolve with the teams.** Every project starts on the default _Sonar way_ profile. Rules that produce false positives are reported, reviewed by tech leads and the DevSecOps team, then tuned. The tool adapts to the projects, not the other way around.

The initial gate on new code: no blocker or critical issues, A ratings for reliability, security and maintainability, every security hotspot reviewed, and at most 3% duplication.

![Quality gate conditions on new code](/images/projects/sonarqube-poc/quality-gate.png "The quality gate used in phase 1, applied to new code only")

Together these controls support several **ISO 27001** requirements: secure development and testing in the development lifecycle, a traceable record of analyses on production code, role-based access with least privilege, and audit logs for governance reviews.

## The result

**Shift-left security, working in the pipeline.** In the demo project, I opened a pull request that added a hard-coded password. The analysis flagged it right inside the pull request, on the exact line:

![Pull request decoration: the analysis comments on the line with a hard-coded password](/images/projects/sonarqube-poc/pr-decoration.png "The issue is reported on the exact line, inside the pull request (secret value hidden)")

The quality gate failed, so the branch policy blocked the merge until the developer fixed it on their feature branch:

![PR summary: quality gate failed on security hotspots and security review rating](/images/projects/sonarqube-poc/pr-quality-gate-failed.png "Quality gate failed: the vulnerable change never reaches develop")

**Why that saves money.** NIST's research on software defects shows that a flaw costs far more to fix the later it is found, **30 times or more in production** than during development. Every issue the gate stops in a pull request is fixed at the cheapest possible moment, by the developer who just wrote it, instead of after a release, an incident or an external audit.

![Average cost of fixing a defect by phase, rising to 30x in production](/images/projects/sonarqube-poc/nist-cost.png "Relative cost of fixing a defect by the phase it is found in (NIST)")

In summary:

- **Vulnerabilities are caught before merge**, with feedback in the pull request, not weeks later.
- **Lower remediation cost**, because issues are fixed in development rather than in production or by outside vendors after delivery.
- **A production-grade SonarQube Server**, live on my own domain, with private networking, SAML SSO through Entra ID and role-based access.
- **A costed Azure architecture**, with the hidden operating costs included.
- **An infrastructure-as-code setup** (Terraform plus Helm values) that can be rebuilt quickly after a failure.
- **Traceable quality and security controls** that support ISO 27001.
