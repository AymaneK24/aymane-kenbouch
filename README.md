# Aymane Kenbouch · Personal site

A static Next.js site with projects and a blog written in Markdown. It deploys to GitHub Pages on every push.

## Run it on your computer

```bash
npm install
npm run dev        # http://localhost:3000, refreshes as you edit
npm run build      # the finished site goes to out/
```

## Publish a new blog post

1. Create the file from the template:
   ```bash
   npm run new:post -- "How I cut our image size by 80%"
   ```
   This creates `content/blog/how-i-cut-our-image-size-by-80.md`. The file name is the page address.
2. Open it and fill in the top part (title, date, category, tags, excerpt, cover), then write the article below the second `---`.
3. Preview with `npm run dev`, then publish:
   ```bash
   git add . && git commit -m "New post: image size" && git push
   ```
   The site rebuilds and goes live in about two minutes (watch the **Actions** tab).

Set `draft: true` to keep a post hidden while you work on it.

## Publish a new project

```bash
npm run new:project -- "Self-hosted GitOps platform"
```

Fill in `content/projects/self-hosted-gitops-platform.md` the same way. `order:` sets its position on the Projects page, and the first three `tags` show on its card.

## Code blocks

Write the language after the three backticks. Add `title="..."` to show a file name in the header:

````markdown
```yaml title="deployment.yaml"
apiVersion: apps/v1
kind: Deployment
```

```bash
kubectl rollout status deployment/api
```
````

Every block gets syntax colours and a **Copy** button. Supported: `bash`, `yaml`, `json`, `python`, `hcl` (Terraform), `docker`, `go`, `typescript`, `ini`, `diff`, `text`. Short code inside a sentence uses single backticks: `` `kubectl` ``.

## Cover pictures

Each post and project has a `cover:`. You have two choices.

**A. Your own picture.** Put the file in `public/images/blog/` or `public/images/projects/` and write:

```yaml
cover:
  image: "/images/blog/my-diagram.png"
```

For hand-drawn diagrams like the ones on iximiuz.com, draw in [Excalidraw](https://excalidraw.com) (free, sketchy style by default), then use Export image > PNG.

**B. A generated sketch.** Describe the boxes and the site draws them by hand on grid paper:

```yaml
cover:
  sketch:
    flow: ["Developer | git push", "*Pipeline | scans + tests", "Kubernetes | production"]
    labels: ["commit", "deploy"]
    notes:
      - { text: "every change is checked", to: 2 }
```

- `flow`: the boxes from left to right. Use `"Title | small text"`. Start an item with `*` to highlight it in green.
- `labels`: the text on each arrow, in order.
- `notes`: handwritten notes. `to: 2` points the arrow at the second box.

For full control, place every box yourself with `boxes`, `arrows`, `texts` and `notes`. The existing projects in `content/projects/` show how. The canvas is 800 × 450, x goes right and y goes down.

## Images inside an article

Put the file in `public/images/blog/` and write:

```markdown
![What the image shows](/images/blog/my-image.png "Caption shown under the image")
```

## Everything else

| What | Where |
|---|---|
| Name, role, links, home page intro, expertise cards | `content/site.ts` |
| Skills | `SKILLS` in `content/site.ts` |
| Certifications | `CERTS` in `content/site.ts`: a title, a badge image in `public/badges/` and the verification link |
| Your photos | `public/images/photo.jpg` (home) and `public/images/photo-face.jpg` (blog) |
| Colours and fonts (Geist + Geist Mono) | `app/globals.css` |
| Home page "how I work" rows | `PILLARS` in `content/site.ts` |
| Technology logos on chips | `lib/logos.ts` maps a name to a file in `public/logos/` (from the devicon package) |
| Project KPIs on the home featured card | `kpis:` in the project's front matter, `new: true` adds the "new" label |

## Put it online

1. Push this folder to a GitHub repository. Name it `AymaneK24.github.io` to get the address `https://aymanek24.github.io/`. Any other name also works, for example `portfolio` gives `https://aymanek24.github.io/portfolio/`.
2. In the repository, open **Settings > Pages > Build and deployment > Source** and choose **GitHub Actions**.
3. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes the site.
