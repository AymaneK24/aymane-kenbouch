---
# ── Project template ────────────────────────────────────────────────
# Create a new project with:   npm run new:project -- "My project title"
# or copy this file to content/projects/<short-name>.md (the file name becomes the URL).
# Files starting with "_" are ignored, so this template never shows on the site.

title: "My project title"          # words recruiters search for, e.g. "Static application security testing (SAST)"
name: "Product or platform"        # e.g. "Jenkins on AWS"
summary: "One sentence that says what you built. Shown in the project list and under the title."
tags: ["GitHub Actions", "Trivy", "Kubernetes"]   # the first 6 show in the project list
status: "Proof of concept"   # starts with "Live" when it is running
role: "DevSecOps Engineer"
year: 2026
order: 20          # position on the Projects page (smaller = first)
live: ""           # link to a live site, or leave empty
repo: ""           # link to the source code, or leave empty

cover:             # optional
  image: ""        # e.g. "/images/projects/my-project.png"
  alt: ""          # what the picture shows
---

## The problem

What was wrong or missing before you started? One or two short paragraphs.

## What I did

- First thing you did
- Second thing you did
- Third thing you did

## Trade-offs

What you gave up, and why.

## What broke

What failed, the cause, and the fix.

## The result

Say what changed, with a number if you have one.

## Example configuration

Code blocks: write the language after the three backticks, and add a file name with title="...".

```yaml title=".github/workflows/ci.yml"
name: ci
on: [push]
jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: trivy fs --exit-code 1 --severity CRITICAL .
```

```bash
kubectl get pods -n production
```

Images: put them in public/images/ and write:
![What the image shows](/images/projects/my-diagram.png "Optional caption under the image")

## What's next

- [planned] Something you haven't built yet. The label shows on the page.
