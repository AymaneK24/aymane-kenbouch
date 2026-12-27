---
title: "Kubernetes security hardening (AKS)"
name: "Three-tier app on Azure, deployed with Azure DevOps"
summary: "A React, Node.js and MongoDB application on Azure Kubernetes Service, hardened at the image, pod, network and edge, and migrated from Ingress NGINX to the Gateway API."
tags: ["AKS", "Gateway API", "Azure DevOps", "NetworkPolicy", "OPA / Rego", "cert-manager", "Terraform"]
stack:
  - { name: "AKS", does: "The managed Kubernetes cluster that runs the three tiers." }
  - { name: "Azure DevOps", does: "Pipelines that build only what changed, push and roll out." }
  - { name: "Docker", does: "Small, non-root images for the React and Node.js tiers." }
  - { name: "NetworkPolicy", does: "Isolates the tiers: each pod only talks to what it needs." }
  - { name: "OPA / Rego", does: "Policy checks with Conftest on the manifests before they are applied." }
  - { name: "Gateway API", does: "Replaces the retired Ingress NGINX, with Contour routing /api and /." }
  - { name: "cert-manager", does: "Let’s Encrypt certificates for HTTPS at the edge." }
  - { name: "Terraform", does: "The Azure infrastructure, written as code." }
status: "Demo project, public source"
role: "DevSecOps Engineer"
year: 2025
order: 1
live: ""
repo: "https://github.com/AymaneK24/Harden-kubernetes-security"
cover:
  alt: "Azure Pipelines detects what changed, builds and pushes images, and deploys to AKS; users reach the app over HTTPS through the Gateway API and an HTTPRoute"
---

## The problem

A Kubernetes deployment that "works" is usually wide open: containers run as root with a writable filesystem, every pod can reach every other pod (including the database), and the edge relies on whatever ingress controller was installed first.

On top of that, the most common ingress controller is going away. Kubernetes SIG Network [retired Ingress NGINX](https://kubernetes.io/blog/2025/11/11/ingress-Nginx-retirement/): after March 2026 it gets no new releases, no bug fixes and no security fixes. Kubernetes recommends the Gateway API as its replacement.

This project takes a three-tier to-do application (React, Node.js, MongoDB) and runs it on Azure Kubernetes Service the way production should look: hardened at every layer, deployed by a pipeline, and served through the Gateway API.

## Architecture

| Tier | Runs as | Exposed to |
|---|---|---|
| **Frontend**: React, served by unprivileged NGINX on 8080 | 3 replicas, user 101 | the Gateway (`/`) |
| **Backend**: Node.js API on 3500 | 3 replicas, user 1001 | the Gateway (`/api`) |
| **MongoDB**: StatefulSet with a persistent volume | 1 replica | the backend only |

The AKS cluster is created with Terraform (`azurerm_kubernetes_cluster`, system-assigned managed identity). Azure Pipelines builds and deploys the application, and the Gateway API with Contour, cert-manager and Let's Encrypt handles HTTPS at the edge.

## Hardening, layer by layer

### 1. The image

- **Multi-stage builds**: the build tools stay in the first stage, and only the result is shipped.
- **Non-root by design**: the frontend runs on `nginx-unprivileged`, and the backend creates and switches to its own user (`USER appuser`, UID 1001).
- Pinned base images (`node:20.19.5-alpine3.22`, `nginx-unprivileged:alpine3.22-slim`), never `latest`.
- Security headers in NGINX: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and hidden files denied.

Every Dockerfile is checked against 10 rules written as policy as code in Rego, run with Conftest: no secrets in `ENV`, trusted base images only, no `latest` tag, no `curl | bash`, no system-wide upgrades, and more.

```rego title="docker-security.rego (excerpt)"
# Do NOT use the 'latest' image tag
deny contains msg if {
    some i
    input[i].Cmd == "from"
    parts := split(input[i].Value[0], ":")
    count(parts) > 1
    contains(lower(parts[1]), "latest")
    msg := sprintf("Line %d: Do not use the 'latest' tag for base images", [i])
}
```

![Conftest output: 10 tests, 10 passed, 0 failures](/images/projects/aks-hardening/conftest.png "Conftest: the Dockerfile passes all 10 security rules")

### 2. The pod

The frontend and backend refuse root and drop every Linux capability. The backend's filesystem is also read-only:

```yaml title="backend/manifests/deployment.yaml (excerpt)"
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 1001
    runAsGroup: 1001
  containers:
  - name: backend
    securityContext:
      allowPrivilegeEscalation: false
      privileged: false
      readOnlyRootFilesystem: true
      capabilities:
        drop: ["ALL"]
    resources:
      requests: { cpu: 250m, memory: 256Mi }
      limits:   { cpu: 500m, memory: 512Mi }
```

Plus resource limits, so one pod can't starve the node, liveness and readiness probes on `/health`, and rolling updates with `maxUnavailable: 0`, so a deployment never takes the app down. Database credentials come from a Kubernetes Secret and a ConfigMap, never from the image.

### 3. The network: only the traffic each tier needs

By default every pod can talk to every other pod. NetworkPolicies turn that into an allow-list: the database accepts connections from the backend only, on 27017 only, and can only reach DNS.

```yaml title="NetworkPolicy/DatabaseNetworkPolicy.yaml (excerpt)"
spec:
  podSelector:
    matchLabels: { app: mongodb }
  policyTypes: [Ingress, Egress]
  ingress:
  - from:
    - podSelector:
        matchLabels: { app: backend }
    ports:
    - { protocol: TCP, port: 27017 }
  egress:
  - to:
    - namespaceSelector:
        matchLabels: { kubernetes.io/metadata.name: kube-system }
      podSelector:
        matchLabels: { k8s-app: kube-dns }
    ports:
    - { protocol: UDP, port: 53 }
    - { protocol: TCP, port: 53 }
```

The frontend and backend get the same treatment. The policies are tested from a throwaway pod: a connection that should be blocked must time out.

```bash title="Test from inside the cluster"
kubectl run busybox --rm -ti --image=busybox -n app -- /bin/sh
wget --spider --timeout=1 mongodb-service:27017   # must fail: only the backend may connect
```

### 4. The pipeline

Azure Pipelines runs on every push to `main` that touches `frontend/` or `backend/`:

1. **Detect changes**: only the tier that changed is rebuilt and redeployed.
2. Build and push to Docker Hub, tagged with the build ID (traceable, never `latest`).
3. Deploy with `kubectl set image`, then wait for `kubectl rollout status`, so a failed rollout fails the pipeline.

The cluster's kubeconfig is stored as an Azure DevOps secure file, and the pipeline checks its own permissions with `kubectl auth can-i` before deploying.

```yaml title="azure-pipelines.yml (excerpt)"
trigger:
  branches: { include: [main] }
  paths:    { include: [frontend/**, backend/**] }
# ...
- bash: |
    kubectl set image deployment/backend-deployment \
      backend=aymanekh24/todo-backend:$(Build.BuildId) -n $(namespace)
    kubectl rollout status deployment/backend-deployment -n $(namespace) --timeout=300s
  displayName: Deploy Backend to Kubernetes
```

### 5. The edge

cert-manager requests a Let's Encrypt certificate for the domain and renews it automatically before it expires (every 90 days). The HTTP-01 challenge is answered through the Gateway itself.

## Migrating from Ingress NGINX to the Gateway API

The app was first exposed with an Ingress and the NGINX controller. With Ingress NGINX retired, I migrated it to the Gateway API, using Contour as the implementation.

![Before: one Ingress object with NGINX annotations; after: GatewayClass, Gateway and HTTPRoute with Contour](/images/projects/aks-hardening/migration.png "From one annotated Ingress to the Gateway API's three typed resources")

The Gateway API splits what the Ingress mixed together into typed resources:

| Ingress (before) | Gateway API (after) | Who owns it |
|---|---|---|
| `ingressClassName: nginx` | **GatewayClass** `contour` | the platform |
| TLS block + `ssl-redirect` annotation | **Gateway**: listeners on 80 and 443, TLS certificate | the cluster operators |
| `rules` / `paths` | **HTTPRoute**: `/api` → backend, `/` → frontend | the application team |

```yaml title="GatewayAPI/gateway.yaml"
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: app-gateway
  namespace: app
spec:
  gatewayClassName: contour
  listeners:
  - name: http
    protocol: HTTP
    port: 80
  - name: https
    protocol: HTTPS
    port: 443
    hostname: aymanekenbouch.online
    tls:
      mode: Terminate
      certificateRefs:
      - name: app-tls-cert
```

```yaml title="GatewayAPI/httproute.yaml"
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: app-route
  namespace: app
spec:
  parentRefs:
  - name: app-gateway
    port: 443
  hostnames: ["aymanekenbouch.online"]
  rules:
  - matches: [{ path: { type: PathPrefix, value: /api } }]
    backendRefs: [{ name: backend-service, port: 3500 }]
  - matches: [{ path: { type: PathPrefix, value: / } }]
    backendRefs: [{ name: frontend-service, port: 8080 }]
```

The migration, step by step:

```bash title="Terminal"
# 1. Gateway API CRDs and the Contour provisioner
kubectl apply -f https://github.com/kubernetes-sigs/gateway-api/releases/download/v1.4.0/standard-install.yaml
kubectl apply -f https://projectcontour.io/quickstart/contour-gateway-provisioner.yaml

# 2. cert-manager
helm install cert-manager jetstack/cert-manager -n cert-manager --create-namespace --version v1.19.1

# 3. GatewayClass and Gateway, then point the DNS A record to the Gateway's address
kubectl apply -f GatewayAPI/gatewayclass.yaml
kubectl apply -f GatewayAPI/gateway.yaml -n app
kubectl get gateway -n app -o jsonpath='{.items[0].status.addresses[0].value}'

# 4. Certificate, then routes
kubectl apply -f GatewayAPI/clusterissuer.yaml
kubectl apply -f GatewayAPI/certificate.yaml -n app
kubectl wait --for=condition=ready certificate app-tls-cert -n app --timeout=300s
kubectl apply -f GatewayAPI/httproute.yaml -n app

# 5. Verify
curl -I https://aymanekenbouch.online
```

The application is served over HTTPS through the Gateway API, with a valid Let's Encrypt certificate:

![The to-do application served over HTTPS on aymanekenbouch.online through the Gateway API](/images/projects/aks-hardening/app-https.png "The app behind the Gateway API, on my own domain")

## Prerequisites

- An Azure subscription, with the Azure CLI, Terraform, kubectl, Helm and Docker.
- A domain name you can point at the Gateway (A record).
- An Azure DevOps project with a Docker Hub service connection and the kubeconfig as a secure file.

```bash title="Terminal"
cd Infrastructure && terraform init && terraform apply
az aks get-credentials --resource-group <resource-group> --name <aks-name>
kubectl create namespace app
kubectl apply -f mongo/manifests/ -n app
kubectl apply -f backend/manifests/ -n app
kubectl apply -f frontend/manifests/ -n app
kubectl apply -f NetworkPolicy/ -n app
```

## Trade-offs

- The pipeline signs in with a kubeconfig stored as a secure file. It works with any cluster and any namespace permissions, but it is a long-lived credential. Workload identity federation would remove it.
- The cluster is a single `Standard_B2s` node and MongoDB runs as one replica. That is enough to test hardening and routing, and says nothing about surviving a node failure.
- The Terraform is one flat configuration with local state. It creates the cluster in one command, and it isn't ready for a team.

## What broke

**Deployments that didn't deploy.** Images were first tagged `latest`. With the same tag on every build, `kubectl set image` changes nothing and no rollout starts. Every image is now tagged with the build ID.

**A frontend that didn't know its API address.** React reads `REACT_APP_BACKEND_URL` when it builds, not when it runs. Passing it to the Docker task as a build argument took several attempts. The pipeline now writes it to `.env` just before `docker build`.

**A pipeline tied to one machine.** The first version ran PowerShell on a self-hosted Windows agent. I rewrote the steps in Bash, and it now runs on a Microsoft-hosted Ubuntu agent that starts clean each time.

## What's next

- [planned] Scan the images with Trivy in the pipeline, and stop on high and critical findings.
- [planned] Give MongoDB its own security context and move it off 4.4, which no longer gets fixes. Make the frontend's filesystem read-only.
- [planned] Run a SonarQube analysis before the build.
- [planned] Move the MongoDB credentials to Azure Key Vault, mounted with the Secrets Store CSI driver and workload identity.
- [planned] Split the Terraform into modules, with remote state and locking.
- [planned] Let Argo CD apply the manifests instead of `kubectl`.
