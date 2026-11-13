---
title: "Root Cause Console: a self-hosted AI SRE"
summary: "A read-only AI SRE that watches Prometheus, Loki, Kubernetes, CloudWatch and Azure Monitor, investigates incidents with its own queries, and answers with the cause, the charts behind it and a confidence level. It never changes production: it finds the cause, people apply the fix."
result: "A cited root cause in minutes, without touching production"
categories: ["SRE", "AI agents", "Observability"]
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
  - { name: "Ollama", does: "Local models, so nothing leaves the network when a team needs that." }
  - { name: "Slack", does: "Alerts with the root cause attached. Teams, Google Chat and email work the same way." }
  - { name: "OpenID Connect", does: "Single sign-on with Entra ID, Okta or Google Workspace, with roles per member." }
  - { name: "Docker", does: "One image for the console, deployed with PostgreSQL and Caddy for HTTPS." }
  - { name: "GitHub Actions", does: "Runs the 270 tests and the type checks on every push." }
role: "Founder and engineer, end to end"
year: 2026
order: 0
new: true
live: ""
demo: "/demo/root-cause-console/"
repo: ""
kpis:
  - { value: "9", label: "read-only tools" }
  - { value: "5", label: "data sources" }
  - { value: "270", label: "tests in CI" }
cover:
  image: "/images/projects/root-cause-console/architecture.png"
  alt: "Architecture: Prometheus, Loki, Kubernetes, CloudWatch, Azure Monitor and deploy webhooks are polled read-only by Root Cause Console; it investigates with Claude, Gemini or Ollama running read-only queries, sends the root cause to Slack, Teams, Google Chat and email, shows it in the web console, and an on-call engineer applies the fix"
---

## The problem

At 3 a.m. the pager goes off with 47 alerts. Most of them are symptoms of one cause, and nothing says which one. The on-call engineer opens Grafana, greps Loki, runs `kubectl describe`, and pastes it all into a chatbot that has never seen the system. Forty minutes later someone is still guessing.

Root Cause Console does that first hour of reading. It watches the tools a team already runs, notices problems as they start, and when asked, investigates them the way a senior engineer would: it forms a hypothesis, runs queries to test it, and answers only with what the data supports.

![The console's overview: what is failing right now, cluster health, golden signals and the problems that need attention](/images/projects/root-cause-console/overview.jpg "The overview, in plain words: 5 alerts firing, 1 target down, 7 workloads failing")

## How an investigation works

1. **Evidence first.** Before the model reasons, the console gathers the metrics, logs, cluster state and recent changes for the problems you ticked. You choose exactly what goes to the model.
2. **The model runs its own queries.** It can ask for more: PromQL or LogQL, a pod's logs, an object's description, recent deploys, past investigations. Nine tools, all read-only. Nothing in them can write data or run a command.
3. **Every claim is checked.** Each query cited in the answer is run again, and every number in it is compared with the data. The confidence level you see is the one left after those checks.
4. **A verdict, not an action.** The answer gives the cause, the evidence, a competing explanation it ruled out, next checks and a suggested fix. People decide and apply it.

![An investigation: the question, the confidence after checks, the summary, evidence, a ruled-out explanation, next checks and a suggested remediation](/images/projects/root-cause-console/investigation.jpg "payments-api crash-loops because its database Service has no pods. High confidence, every cited number matches the data")

Every claim points to a query you can rerun. The console draws the chart from the same query the model cited, so the team can open it and check it themselves.

![Failed requests per service, with one service jumping past its 1% limit](/images/projects/root-cause-console/metrics.jpg "The evidence chart behind the answer: failed requests jump from 0.3% to 4.9%")

## Fewer, better alerts

Alert fatigue is why people mute pagers. Every problem passes a few checks before anyone is messaged: a grace period for blips that clear on their own, grouping so one incident sends one message, flapping detection for limits set too close to normal, and a rate limit per channel. Nothing is hidden in the console; only the messages are held back.

![Noise control: problems started, messages sent, held back, cleared within the grace period, sent together](/images/projects/root-cause-console/noise.jpg "Last 7 days: 312 problems started, 14 messages sent")

The team can mark a recurring issue as a real problem, a false alarm or expected, and the console remembers it.

![Recurring issues with a verdict menu: not reviewed, real problem, false alarm, expected](/images/projects/root-cause-console/verdict-open.jpg "Recurring issues, flagged when they look like a limit set too close to normal")

## Alerts that already know the cause

When a problem starts, the console can investigate it on its own and send the answer with the alert. Messages a channel refuses are kept and retried with backoff, so an outage of Slack or of the mail server doesn't lose them, and a late one is marked as delayed.

![Alert email: status, start time, AI confidence after checks, what the AI found and the likely root cause](/images/projects/root-cause-console/email.jpg "An alert email with the root cause and the investigation report attached as a PDF")

## Runbooks people follow

Fixes that come back are written once as workflows: steps, commands, risk and how to undo. The console matches them to problems and can draft one from an investigation, but it never runs them. A person reads each step and carries it out.

![The workflow library: payments-api can't reach its database, with three steps and a command to copy](/images/projects/root-cause-console/runbook.jpg "Workflows are for people. The console can't run these steps")

## Cost under control

An investigation sends the same instructions and context in every round, so the console caches them, and a cheaper model can run the query rounds while the strong one writes the answer. Spend is shown per model with a monthly budget, and local Ollama models cost nothing per call.

![Savings: spent this month, saved by prompt caching, share of input read from cache, query rounds on the cheaper model](/images/projects/root-cause-console/savings.jpg "Prompt caching and a cheaper model for the query rounds")

## Built to sit next to production

- **Read-only by design.** Every source is reached with read-only credentials, and requests to internal addresses are blocked (SSRF protection).
- **Access.** Single sign-on with OpenID Connect, roles per member, and API keys that never reach the browser. Secrets are encrypted at rest.
- **A record of everything.** Every prompt sent to a model is stored exactly as sent, in an audit trail protected by a hash chain.
- **It watches itself.** A watchdog restarts stalled polling, `/healthz` reports a stuck loop, a heartbeat pings an outside uptime monitor, and after three failed polls in a row the console alerts about itself.

![The audit trail: every action and every prompt, with a hash chain check](/images/projects/root-cause-console/logs-audit.jpg "Every prompt, on the record")

## What I learned

- **Trust comes from checks, not from the model.** Re-running cited queries and comparing numbers did more for answer quality than any prompt change.
- **Most of the work is not AI.** Polling many sources reliably, keeping alerts through restarts and staying quiet when nothing is wrong took more engineering than the investigation itself.
- **Read-only is a feature.** Teams let a tool near production when they know it can't break anything.
