# Aymane Kenbouch · Personal site

A static Next.js site with projects and a blog written in Markdown. Every branch is checked in GitHub Actions, and `main` deploys to GitHub Pages.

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

Fill in `content/projects/self-hosted-gitops-platform.md` the same way. `order:` sets its position on the Projects page.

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

A cover is optional. Put the file in `public/images/blog/` or `public/images/projects/` and write:

```yaml
cover:
  image: "/images/blog/my-diagram.png"
  alt: "What the picture shows"
```

## Images inside an article

Put the file in `public/images/blog/` and write:

```markdown
![What the image shows](/images/blog/my-image.png "Caption shown under the image")
```

## Everything else

| What | Where |
|---|---|
| Name, title, links | `PROFILE` in `content/site.ts` |
| Results, core stack | `RESULTS`, `LAYERS` in `content/site.ts` |
| Experience, certifications, education, languages | `EXPERIENCE`, `CERTS`, `EDUCATION`, `LANGUAGES` in `content/site.ts`; badge images in `public/badges` |
| The project showcase on the home page | `app/page.tsx` |
| Project title and product | `title:` is the discipline, `name:` the product or platform |
| Project status | `status:` in the project's front matter. A status that starts with "Live" shows on yellow |
| Unfinished work | Start a list item with `[planned]` to show a Planned label |
| Architecture diagrams | `lib/diagrams.ts`, one entry per project file name |
| Resume | Edit the text in `resume/build.py` and run it. It writes the English and French PDFs in `public/resume/`, which the Resume popup links to |
| Logo | `components/Mark.tsx` (header), `app/icon.svg` (browser tab), `app/apple-icon.png` (phones) |
| Colours and type | `app/globals.css` |

## Checks

`npm run build && npm run typecheck && npm run check` runs what GitHub Actions runs: types, then internal links, anchors and image alt text in the built site. The workflows also audit the dependencies.

## Put it online

1. Push this folder to a GitHub repository. Name it `AymaneK24.github.io` to get the address `https://aymanek24.github.io/`. Any other name also works, for example `portfolio` gives `https://aymanek24.github.io/portfolio/`.
2. In the repository, open **Settings > Pages > Build and deployment > Source** and choose **GitHub Actions**.
3. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes the site.
