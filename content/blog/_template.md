---
# ── Blog post template ──────────────────────────────────────────────
# Create a new post with:   npm run new:post -- "My post title"
# or copy this file to content/blog/<short-name>.md (the file name becomes the URL).
# Files starting with "_" are ignored, so this template never shows on the site.

title: "My post title"
date: 2026-11-01                 # newest posts appear first
category: "Kubernetes"           # one category
tags: ["kubernetes", "security"] # shown as #tags
excerpt: "Two sentences that make people want to read it. Shown on the Blog page."
draft: false                     # true hides the post until you are ready

cover:
  # Option A: your own picture (screenshot, Excalidraw export...). Put it in public/images/blog/
  # image: "/images/blog/my-post.png"

  # Option B: a hand-drawn diagram, generated for you. Boxes from left to right, * = highlighted.
  sketch:
    flow: ["Before | manual steps", "*After | automated", "Result | faster + safer"]
    labels: ["I changed", "so"]
    notes:
      - { text: "the main idea of the post", to: 2 }
---

Start with the problem in one or two short paragraphs. Why should the reader care?

## First section

Write normally. **Bold**, *italic*, [links](https://kubernetes.io) and `inline code` all work.

```yaml title="deployment.yaml"
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 2
```

```bash title="Terminal"
kubectl apply -f deployment.yaml
kubectl rollout status deployment/api
```

## Second section

1. Numbered steps
2. Work like this

> A short quote or key takeaway.

![What the image shows](/images/blog/my-image.png "Optional caption")

## Wrapping up

End with what the reader should take away, or what to try next.
