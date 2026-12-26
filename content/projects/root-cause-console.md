---
title: "Root Cause Console"
summary: "A self-hosted tool that investigates production incidents. It reads metrics, logs and cluster state with read-only access, runs its own queries, and reports the cause with the evidence behind it. A person applies the fix."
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
  - { name: "GitHub Actions", does: "Runs the 270 tests and the type checks on every push." }
role: "Founder and engineer"
year: 2026
order: 0
live: ""
demo: "/demo/root-cause-console/"
repo: ""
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
2. The model asks for more data through nine read-only tools: PromQL, LogQL, pod logs, object descriptions, recent deploys and past investigations.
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

## What I learned

- Running the cited queries again and comparing the numbers improved the answers more than any prompt change did.
- Most of the engineering went into polling many sources reliably, keeping alerts through restarts and staying quiet when nothing is wrong.
