---
title: "Keyless Azure DevOps pipelines with workload identity federation"
date: 2026-10-12
category: "CI/CD"
tags: ["azure-devops", "oidc", "entra-id"]
excerpt: "Service principal secrets expire, leak and get copied into places they should never be. Here is how I removed them from our pipelines entirely."
cover:
  sketch:
    boxes:
      - { id: "p", x: 40, y: 170, w: 180, h: 90, title: "Pipeline", sub: "Azure DevOps" }
      - { id: "e", x: 310, y: 170, w: 180, h: 90, title: "Entra ID", sub: "federated credential", style: "highlight" }
      - { id: "a", x: 580, y: 170, w: 180, h: 90, title: "Azure", sub: "resource group" }
      - { id: "s", x: 330, y: 330, w: 140, h: 52, title: "client secret", style: "crossed" }
    arrows:
      - { from: "p", to: "e", label: "OIDC token" }
      - { from: "e", to: "a", label: "access" }
    notes:
      - { x: 250, y: 70, text: "a fresh token for every run", to: [262, 182] }
      - { x: 560, y: 395, text: "nothing left to leak!", to: [474, 362] }
---

Most Azure DevOps pipelines reach Azure through a service connection backed by a service principal and a client secret. It works, but that secret is a long-lived credential: it has to be rotated, it can be copied, and if it leaks it keeps working until someone notices.

Workload identity federation removes the secret altogether. Instead of storing a password, Azure trusts tokens that Azure DevOps issues for one specific service connection. Each pipeline run gets a short-lived token, and there is nothing to steal or rotate.

## How the trust works

Azure DevOps acts as an OpenID Connect issuer. In Entra ID you add a federated credential to an app registration (or a managed identity) that says: accept tokens from this issuer, but only when the subject is this exact service connection.

```text title="Federated credential"
issuer:  https://vstoken.dev.azure.com/<organization-id>
subject: sc://<organization>/<project>/<service-connection-name>
```

If any part of the subject does not match, the token is rejected. That is what keeps the trust narrow: a pipeline in another project cannot borrow it.

## The steps I followed

1. Create the service connection with the **Workload identity federation** authentication type, or convert an existing secret-based connection from its settings.
2. Add the federated credential in Entra ID using the issuer and subject that Azure DevOps shows.
3. Give the identity only the roles it needs, scoped to the resource group rather than the subscription.
4. Run the pipeline, confirm it authenticates, then delete the old client secret so it cannot be used again.

Nothing changes in the pipeline YAML. Tasks such as `AzureCLI@2` keep using the same service connection name:

```yaml title="azure-pipelines.yml"
steps:
  - task: AzureCLI@2
    inputs:
      azureSubscription: prod-federated   # the federated service connection
      scriptType: bash
      scriptLocation: inlineScript
      inlineScript: |
        az account show --query name -o tsv
        az group list -o table
```

To check which connections still use a secret, list them with the Azure DevOps CLI and look at the authorization scheme:

```bash title="Terminal"
az devops service-endpoint list \
  --project my-project \
  --query "[].{name:name, scheme:authorization.scheme}" -o table
```

## What it changed

- No stored secrets in the pipelines, so nothing to leak or rotate.
- Every token is short-lived and tied to one connection in one project.
- Access reviews became simpler: the role assignment is the whole story.

> The safest secret is the one that does not exist.

If you still have secret-based service connections, start with the ones that deploy to production. Converting them is quick, and it closes one of the most common ways cloud credentials end up exposed.
