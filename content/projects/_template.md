---
# ── Project template ────────────────────────────────────────────────
# Create a new project with:   npm run new:project -- "My project title"
# or copy this file to content/projects/<short-name>.md (the file name becomes the URL).
# Files starting with "_" are ignored, so this template never shows on the site.

title: "My project title"
summary: "One sentence that says what you built. Shown on the card and under the title."
result: "The outcome in a few words, e.g. −40% build time"
categories: ["CI/CD", "Security"]        # first one appears in the breadcrumb
tags: ["GitHub Actions", "Trivy", "Kubernetes"]   # the first 3 show on the card
role: "DevSecOps & Cloud Engineer"
year: 2026
order: 20          # position on the Projects page (smaller = first)
live: ""           # link to a live site, or leave empty
repo: ""           # link to the source code, or leave empty

cover:
  # Option A: a screenshot or drawing. Put the file in public/images/projects/
  # image: "/images/projects/my-project.png"

  # Option B: a hand-drawn diagram, generated for you.
  # Write the boxes from left to right. "Title | small text". Start with * to highlight one.
  sketch:
    flow: ["Developer | git push", "*Pipeline | scans + tests", "Kubernetes | production"]
    labels: ["commit", "deploy"]                     # text on the arrows, in order
    notes:
      - { text: "every change is checked", to: 2 }   # handwritten note pointing at box 2
---

## The problem

What was wrong or missing before you started? One or two short paragraphs.

## What I did

- First thing you did
- Second thing you did
- Third thing you did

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
