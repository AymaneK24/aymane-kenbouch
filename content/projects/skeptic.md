---
title: "Skeptic: a free Zero Trust toolkit for DevOps"
summary: "A free web toolkit I built in my spare time. It turns DevSecOps and cloud best practices into checklists, generators and guides teams can use straight away, with no sign-up."
result: "13 free tools, live"
categories: ["Security", "CI/CD", "Cloud"]
tags:
  ["Next.js", "TypeScript", "GitHub Actions", "OPA", "Kubernetes", "Terraform"]
stack:
  - { name: "Next.js", does: "The site: checklists, generators and guides, exported as static pages." }
  - { name: "TypeScript", does: "All the tools’ logic, type-checked." }
  - { name: "GitHub Actions", does: "Builds and publishes the site to GitHub Pages." }
  - { name: "OPA", does: "Policy examples and generators for Rego." }
  - { name: "Kubernetes", does: "Security checklists and generated manifests." }
  - { name: "Terraform", does: "Generated infrastructure snippets and guides." }
role: "Creator, design to deployment"
year: 2026
order: 5
live: "https://aymanek24.github.io/Skeptic/"
repo: "https://github.com/AymaneK24/Skeptic"
cover:
  image: "/images/projects/skeptic/cover.jpg"
  alt: "The Skeptic home page: Trust nothing. Ship anyway."
---

## Why I built it

Most security advice for pipelines and cloud accounts lives in long documents, vendor blogs and PDF checklists. Teams agree with it, then go back to shipping, because turning a 40-page benchmark into a working pipeline takes time nobody has.

Skeptic is my answer to that, built in my free time. Its idea is in its tagline: **trust nothing, ship anyway**. Every commit, token and deployment has to prove itself, and the site gives you the actual pipeline, policy or checklist to make that happen. It is free, it needs no account, and nothing you type leaves your browser.

## What's inside

The tools follow the path of a change, from the code to the cloud.

### Is my pipeline safe?

A checklist of 17 practices grouped by area: source and access, secrets, the pipeline itself, build and artifacts, and deploy and run. Tick what your CI/CD already does and you get a score and the **three fixes worth making first**. Each item has a "Why it matters" note.

![The pipeline check: a score of 18%, "Needs work", and the three next fixes](/images/projects/skeptic/pipeline-check.jpg "Is my pipeline safe? A score and the next fixes, ranked")

### Build me a pipeline

Pick a CI system (**GitHub Actions, GitLab CI, Azure DevOps or Jenkins**) and the checks you want: secret scanning, code scanning (SAST), dependency scanning, Terraform checks, container image scanning and an SBOM. Skeptic writes a ready-to-paste pipeline with least-privilege permissions and **keyless cloud login through OIDC**, so no cloud keys are stored in the CI system.

![Choosing a CI system and the checks to include](/images/projects/skeptic/pipeline-builder.jpg "Pick a CI system and the checks you want")

The output is real YAML, with pinned action versions and a short list of what to do after pasting it:

![A generated GitHub Actions workflow with a Gitleaks secret scan and follow-up steps](/images/projects/skeptic/pipeline-output.jpg "The generated workflow, ready to paste into .github/workflows/")

Every check uses a free default tool, such as Gitleaks for secrets or Trivy for images, and the page lists alternatives and what they cost.

### Harden containers and Kubernetes

- **Harden containers** turns Dockerfile rules into **policy as code**: Open Policy Agent rules written in Rego and checked by Conftest on every change. The policy blocks unpinned base images, root users, secrets in the image, unverified downloads and `sudo`.
- **Harden Kubernetes** gives a 17-point hardening checklist (cluster access, workloads, network, secrets) plus hardened manifests for a typical web workload.

![Dockerfile rules turned into an OPA policy, with the list of what each rule enforces](/images/projects/skeptic/containers-policy.jpg "Harden containers: Dockerfile rules as an OPA/Rego policy")

Here is one of the real rules, and what Conftest prints for a risky Dockerfile:

```rego title="policy/dockerfile.rego (excerpt)"
# 1. Base images need a fixed version.
deny contains msg if {
	some img in base_images
	no_fixed_version(img)
	msg := sprintf("Base image %q has no fixed version. Use a version tag, or better a digest (@sha256:...).", [img])
}
```

```bash title="Terminal"
$ conftest test Dockerfile --policy policy/
FAIL - Dockerfile - main - Base image "node:latest" has no fixed version. Use a version tag, or better a digest (@sha256:...).
FAIL - Dockerfile - main - ENV API_TOKEN bakes a secret into the image. Pass it at run time, or use a BuildKit secret mount.
FAIL - Dockerfile - main - The final stage never sets USER, so the container runs as root. Add a non-root USER.

10 tests, 3 passed, 1 warning, 6 failures, 0 exceptions
```

### Sign your software

Explains the supply-chain problem in plain words, then walks through **keyless signing with Sigstore Cosign**: the pipeline proves who it is, gets a short-lived certificate, signs the image, and production only runs images that carry a valid signature from your own pipeline.

![Sign your software: the problem, the solution and how keyless signing works](/images/projects/skeptic/signing.jpg "Sign your software: how keyless signing protects the supply chain")

### Leaked a key?

An incident runbook for the worst afternoon of the week. Pick what leaked (an AWS key, Azure secret, GitHub token, Azure DevOps PAT or GitLab token) and get the steps **in the right order**: revoke first, investigate second, clean the history last. Each step has the exact command to copy.

![Leaked a key? Ordered steps with the exact command to deactivate an AWS key](/images/projects/skeptic/leaked-key.jpg "Leaked a key? Revoke first, investigate second, clean up last")

### Threat model

Say what you are protecting (a web app or API, a CI/CD pipeline, a Kubernetes cluster or a cloud account) and switch on the facts that apply, such as "reachable from the internet" or "keeps cloud keys in CI/CD". You get the likely threats, **ranked by risk and labelled with STRIDE**, each with a concrete fix.

![Threat model: pick a system, switch on what applies, get ranked threats with fixes](/images/projects/skeptic/threat-model.jpg "Threat model: ranked threats, each with a fix")

### Which cloud?

A decision helper built on the **six pillars of the AWS Well-Architected Framework**. You weight each pillar, enter your team's experience and switch on must-haves such as data residency, HIPAA, PCI DSS or FedRAMP High. A radar chart compares AWS, Azure, Google Cloud and a private cloud, with a fit percentage for each.

![Which cloud? Experience, must-haves and a radar chart of pillar scores for four providers](/images/projects/skeptic/which-cloud.jpg "Which cloud? Six weighted pillars compared on a radar chart")

### Save money, Terraform and cloud checks

- **Save money** estimates monthly savings from shutting down non-production at night, Spot instances and commitment discounts, then links step-by-step guides for AWS, Azure and Kubernetes (Spot, Karpenter, KEDA).
- **Check my Terraform** is a 14-point review for infrastructure code, plus a safe remote state backend to start from.
- **Is my cloud safe?** is a baseline review for a new or existing AWS or Azure account.

![Save money: an estimator showing about 4,649 a month in possible savings](/images/projects/skeptic/save-money.jpg "Save money: estimate first, then follow the guides")

### Why it matters, in numbers

The home page opens with a small threat dashboard built from public sources: CVEs published per year, the pace of new vulnerabilities, and how many entries CISA adds each month to its **Known Exploited Vulnerabilities** catalog. Each figure links to its source and shows the date it was collected.

![Threat dashboard: 48,185 CVEs in 2025, a new CVE about every 10 minutes, and the CISA KEV catalog by month](/images/projects/skeptic/threat-dashboard.jpg "The threat dashboard on the home page, with sources and dates")

## What's next

The sidebar already lists the next tools: a file checker for pipelines and Dockerfiles, a cloud cost calculator, and a page of certifications and free learning resources. Visitors can also suggest a tool from the site.
