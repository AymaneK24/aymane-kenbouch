---
title: "Site reliability engineering (SRE) and observability with AI"
name: "Root Cause Console"
summary: "Root Cause Console is an open-source tool that investigates production incidents on your own servers. It reads metrics, logs and cluster state with read-only access, runs its own queries, and reports the cause with the evidence behind it. A person applies the fix."
tags: ["Python", "FastAPI", "PostgreSQL", "Prometheus", "Grafana Loki", "Kubernetes", "Claude", "Docker"]
stack:
  - { name: "Python", does: "The whole engine: polling loops, detection rules, the investigation runner and its read-only tools." }
  - { name: "FastAPI", does: "The web console and its API, sign-in and SSO, and the webhooks Alertmanager and CI systems post to." }
  - { name: "PostgreSQL", does: "Problems, investigations, the delivery queue that survives restarts, encrypted secrets and the audit log." }
  - { name: "Prometheus", does: "Metrics, firing alerts and scrape targets. The model writes its own PromQL; the console runs it read-only." }
  - { name: "Grafana Loki", does: "Logs. Error-like lines per stream, and LogQL the model can ask for during an investigation." }
  - { name: "Kubernetes", does: "Pods, events, rollouts and services, read through a read-only service account." }
  - { name: "AWS CloudWatch", does: "Cloud metrics and alarms for teams running on AWS, with the same detection as Prometheus." }
  - { name: "Azure Monitor", does: "Cloud metrics for teams on Azure, signed in with a read-only identity." }
  - { name: "Claude", does: "The main model. Prompt caching keeps the repeated part of each round cheap." }
  - { name: "Gemini", does: "A second cloud model, chosen per workspace." }
  - { name: "Ollama", does: "Local models, for teams that can’t send data outside their network." }
  - { name: "Slack", does: "Alerts with the root cause attached. Teams, Google Chat and email work the same way." }
  - { name: "OpenID Connect", does: "Single sign-on with Entra ID, Okta or Google Workspace, with roles per member." }
  - { name: "Docker", does: "One image for the console, deployed with PostgreSQL and Caddy for HTTPS." }
  - { name: "GitHub Actions", does: "Runs the tests and scans, then publishes the image." }
status: "Live, open source"
role: "Founder and engineer"
year: 2026
order: 0
live: "https://rootcauseconsole.online"
demo: "https://rootcauseconsole.online/#demo"
repo: "https://github.com/AymaneK24/SRE-AI-Agent"
cover:
  alt: "Architecture: Prometheus, Loki, Kubernetes, CloudWatch, Azure Monitor and deploy webhooks are polled read-only by Root Cause Console; it investigates with Claude, Gemini or Ollama running read-only queries, sends the root cause to Slack, Teams, Google Chat and email, shows it in the web console, and an on-call engineer applies the fix"
---

## The problem

One failure in production can fire dozens of alerts. Most are symptoms, and nothing says which one is the cause. The on-call engineer opens Grafana, searches Loki, runs `kubectl describe` and pieces it together by hand.

Root Cause Console does that first round of reading. It watches the monitoring tools a team already runs, groups related problems, and investigates the ones you select.

The screenshots on this page show sample data from a fictional company, Kestrelle.

![The console's overview: what is failing right now, cluster health, golden signals and the problems that need attention](/images/projects/root-cause-console/overview.jpg "The overview: 5 alerts firing, 1 target down, 7 workloads failing")

## How an investigation works

1. The console gathers metrics, logs, cluster state and recent changes for the problems you ticked. Nothing else goes to the model.
2. The model asks for more data, up to ten queries, through nine read-only tools: PromQL, LogQL, pod logs, object descriptions, recent deploys and past investigations.
3. The console runs every cited query again and compares each number in the answer with the data. The confidence level reflects those checks.
4. The report gives the cause, the evidence, one explanation it ruled out, the next checks and a suggested fix. An engineer decides what to do.

![An investigation: the question, the confidence after checks, the summary, evidence, a ruled-out explanation, next checks and a suggested remediation](/images/projects/root-cause-console/investigation.jpg "payments-api crash-loops because its database Service has no pods")

The charts are drawn from the same queries the model cited, so anyone can open one and check it.

![Failed requests per service, with one service jumping past its 1% limit](/images/projects/root-cause-console/metrics.jpg "Failed requests jump from 0.3% to 4.9%")

## Security

- Every data source is reached with read-only credentials. None of the model's tools can write data or run a command.
- Requests to internal addresses are blocked, to prevent server-side request forgery (SSRF).
- Sign-in uses OpenID Connect, with a role per member. API keys never reach the browser, and secrets are encrypted at rest.
- Every prompt is stored exactly as it was sent, in an audit log protected by a hash chain.
- Teams that can't send data to a cloud model can run a local one through Ollama.

![The audit trail: every action and every prompt, with a hash chain check](/images/projects/root-cause-console/logs-audit.jpg "The audit log, with every prompt and its hash chain check")

## Alerting

A problem goes through several checks before anyone is messaged: a grace period for blips that clear on their own, grouping, flapping detection and a rate limit per channel. The console still shows everything it held back.

![Noise control: problems started, messages sent, held back, cleared within the grace period, sent together](/images/projects/root-cause-console/noise.jpg "Seven days of sample data: 312 problems started, 14 messages sent")

The team can mark a recurring issue as a real problem, a false alarm or expected, and the console remembers the verdict.

![Recurring issues with a verdict menu: not reviewed, real problem, false alarm, expected](/images/projects/root-cause-console/verdict-open.jpg "Recurring issues, flagged when their limit looks too close to normal")

The console can also investigate a new problem on its own and send the result with the alert. If Slack or the mail server is down, messages are kept, retried with backoff and marked as delayed.

![Alert email: status, start time, AI confidence after checks, what the AI found and the likely root cause](/images/projects/root-cause-console/email.jpg "An alert email with the likely cause and the full report attached as a PDF")

The console monitors itself too. A watchdog restarts stalled polling, `/healthz` reports a stuck loop, and a heartbeat pings an external uptime monitor.

## Runbooks

Recurring fixes are written once as workflows, with the steps, the commands, the risk and how to undo them. The console matches them to problems and can draft one from an investigation. It never runs them.

![The workflow library: payments-api can't reach its database, with three steps and a command to copy](/images/projects/root-cause-console/runbook.jpg "A runbook matched to a problem")

## Cost

Each round of an investigation repeats the same instructions and context, so that part is cached. A cheaper model can run the query rounds while a stronger one writes the answer. Spend is tracked per model against a monthly budget.

![Savings: spent this month, saved by prompt caching, share of input read from cache, query rounds on the cheaper model](/images/projects/root-cause-console/savings.jpg "Savings from prompt caching and a cheaper model for query rounds")

## Release pipeline

Two public GitHub Actions workflows, [ci.yml](https://github.com/AymaneK24/SRE-AI-Agent/blob/main/.github/workflows/ci.yml) and [image.yml](https://github.com/AymaneK24/SRE-AI-Agent/blob/main/.github/workflows/image.yml), run these steps.

1. Lint, type checks, a dependency audit, and 302 tests. The tests run twice, on SQLite and on PostgreSQL.
2. SonarQube Cloud analysis. A failed quality gate stops `main`. The job signs in with GitHub's identity token, so there is no Sonar secret to leak.
3. Trivy on the source. A high or critical finding that has a fix stops the build.
4. The image is built, scanned and started. The job checks that it becomes healthy, runs as an unprivileged user, and contains no shell.
5. Only `main` publishes to Docker Hub, for amd64 and arm64, with an SBOM and build provenance.

Actions in the image workflow are pinned to a commit, not a tag, because the Trivy compromise of March 2026 worked by moving release tags. Accepted findings are listed in a file with a reason, and most have an expiry date.

## Penetration test

A penetration test on 5 November 2026 reported 20 findings: one critical, two high, five medium, four low and eight informational. I fixed 19. I accepted the last one, sequential IDs, because every object checks access before answering.

| Finding | Fix |
|---|---|
| Critical: an account's email could be changed without the password | The current password is required, the new address must confirm, and all sessions end |
| High: engineers could read each other's investigations | An investigation belongs to whoever started it. Others get a 404 |
| Medium: server-side request forgery through the model address | Encoded and internal addresses are refused, and the check repeats at connection time to stop DNS rebinding |

Each fix has automated tests. I wrote those tests myself, so an independent retest is still needed. The [full response](https://github.com/AymaneK24/SRE-AI-Agent/blob/main/docs/PENTEST-RESPONSE.md) is in the repository.

## What broke

**One failed check ended all monitoring.** If the database restarted during a poll, the polling loop stopped and no more alerts were sent. A failed poll now keeps the last picture and marks it stale. A watchdog restarts a loop that ends, and `/healthz` returns 503 when one is stuck. ([c3a9b53](https://github.com/AymaneK24/SRE-AI-Agent/commit/c3a9b53), [c2f2508](https://github.com/AymaneK24/SRE-AI-Agent/commit/c2f2508))

**The console raised its own errors.** Loki logs every query it runs, and the error-count query contains the word "error". Each poll therefore added errors to Loki's own stream. Those lines are now excluded. ([cb24089](https://github.com/AymaneK24/SRE-AI-Agent/commit/cb24089))

**The first checks ran late after a reboot.** Timers started at zero on a clock that counts from boot, so on a freshly started server nothing looked due yet. They now start at "never". ([914f6a7](https://github.com/AymaneK24/SRE-AI-Agent/commit/914f6a7))

**A security upgrade failed without saying so.** The Dockerfile ran `apk upgrade && pip uninstall … || true`, and the `|| true` covered both commands. I split them, and the build now fails if a vulnerable version of musl, OpenSSL or SQLite is still installed. ([ef246ce](https://github.com/AymaneK24/SRE-AI-Agent/commit/ef246ce), [8cf8959](https://github.com/AymaneK24/SRE-AI-Agent/commit/8cf8959))

## Trade-offs

- It never applies a fix. That is slower than automatic remediation, and it is why a team can point it at production.
- It runs as a single instance, because live runs and rate limits stay in one process. A larger installation needs a larger server.
- Administrators can connect it to private addresses, since reaching Prometheus on an internal network is its job. An allow-list narrows that, and cloud metadata addresses are always blocked.
- I built a service dependency map, about 1,500 lines, and removed it the same day. Cause ranking based on evidence replaced it three days later. ([410b268](https://github.com/AymaneK24/SRE-AI-Agent/commit/410b268), [ce22c7d](https://github.com/AymaneK24/SRE-AI-Agent/commit/ce22c7d))
- The checks catch invented numbers and failed queries. They can't prove that a diagnosis is right, and I publish no accuracy score.

## Example postmortem

Written for a fictional outage at Kestrelle, to show the format I use.

| Time (UTC) | Event |
|---|---|
| 22:14 | A Helm upgrade moves `payments-db` from 3.7.2 to 3.8.0 |
| 22:16 | `payments-api` crash-loops. Failed requests on `checkout-api` rise from 0.3% to 4.9% |
| 22:19 | One message reaches the on-call channel, with the likely cause |

- **Impact:** about one checkout request in twenty failed.
- **Cause:** the new chart renamed the database pods' label. The Service still selected the old one, so it matched no pods and every connection was refused.
- **Ruled out:** a bad `payments-api` release. The same version had been running for days and started normally until the database refused it.
- **Fix:** `helm rollback payments-db -n payments`, or update the Service selector.
- **Follow-up:** compare rendered selectors and labels in the pipeline before a chart upgrade, and alert when a Service has no endpoints.

## What's next

- [planned] An independent retest of the penetration test findings.
- [planned] A security context for the in-cluster PostgreSQL and Caddy, with a tested migration for existing disks.
