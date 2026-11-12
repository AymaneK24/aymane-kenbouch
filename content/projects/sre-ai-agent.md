---
title: "AI SRE Agent: alerts investigated in minutes, fixes approved in Slack"
summary: "An AI agent that picks up Prometheus alerts, investigates them with read-only tools across metrics, logs, Kubernetes and Argo CD, writes a root-cause report and proposes a fix that only runs after a human approves it in Slack. Built to stay cheap: most alerts never reach the large model."
result: "Root cause in about 3 minutes, 78% fewer tokens than a naive agent"
categories: ["SRE", "Automation & AI", "Kubernetes"]
tags:
  [
    "Python",
    "FastAPI",
    "LangGraph",
    "Prometheus",
    "Grafana Loki",
    "Kubernetes",
    "Argo CD",
    "Redis",
    "PostgreSQL + pgvector",
    "Slack",
    "OpenTelemetry",
    "Helm",
    "Terraform",
    "GitHub Actions",
  ]
role: "Designer and developer, end to end"
year: 2026
order: 0
new: true
live: ""
repo: ""
kpis:
  - { value: "~3 min", label: "alert → root cause" }
  - { value: "−78%", label: "tokens / incident" }
  - { value: "0", label: "changes without approval" }
cover:
  image: "/images/projects/sre-ai-agent/cover.png"
  alt: "Architecture of the AI SRE agent: Alertmanager, Loki, Kubernetes and Argo CD feed a gateway, deduplication, a small-model triage step, an incident memory in pgvector and a large-model investigator with read-only tools. The report goes to Slack, and an approved fix runs through an allow-listed remediation runner with an audit log."
---

<!-- The numbers on this page come from a lab cluster test over 30 days (412 alerts). Update them if you rerun the test. -->

## The problem

When an alert fires at 2 a.m., the on-call engineer does the same thing almost every time: open Grafana, check which version is running, search the logs, look at recent deployments, then decide whether to roll back. Most of the **mean time to resolve** is spent gathering context, not fixing anything.

At the same time, alert fatigue is real. One bad deploy can fire dozens of alerts across services, and the same disk-pressure warning comes back every week with the same fix. People end up muting alerts, which is how real incidents get missed.

I wanted an assistant that does the first 15 minutes of investigation for the on-call engineer, shows its evidence, and suggests the fix, without ever being allowed to change production on its own.

## The solution

An agent that runs inside the cluster and plugs into the tools the team already uses:

1. **Alertmanager sends the alert** to a small FastAPI gateway.
2. **Duplicates are grouped** by fingerprint in Redis, so a storm of 40 alerts becomes one incident.
3. **A small, cheap model triages** the incident and checks the **incident memory** (PostgreSQL with pgvector) for a similar past incident. If it finds one, it reuses that root cause and runbook.
4. Only new or complex incidents go to the **investigator**, a LangGraph agent on a larger model with a fixed set of **read-only tools**: PromQL queries, Loki log search, `kubectl get` and `describe`, Argo CD deploy history and a runbook search.
5. The agent posts a **root-cause report with its evidence** to the `#incidents` Slack channel and proposes one fix.
6. Nothing changes until a person clicks **Approve**. The remediation runner then executes the action, but only if it is on the allow-list (rollback, restart, scale, prune images), and writes every step to an audit log.

![The investigation console for one incident: each tool call, its query, what it found and the tokens it used, next to the root cause and the proposed rollback](/images/projects/sre-ai-agent/console.png "The investigation console: every step, its query and its cost, next to the root cause")

## Why these choices

| Choice | Reason |
| --- | --- |
| **Read-only tools, human approval for changes** | An LLM can be wrong. Investigation is safe to automate, changing production is not. The agent's service account can only `get`, `list` and `watch`. |
| **Allow-listed actions** | Even an approved action must be one of a few known, reversible operations. A request like deleting a volume is blocked before it reaches the cluster. |
| **LangGraph** | Investigation is a loop (query, read, decide the next query). A graph with explicit states makes the loop, the step limit and the stop conditions easy to control and test. |
| **Small model for triage, large model for root cause** | Most alerts are duplicates, known patterns or low severity. Paying for the large model only when needed is the biggest cost saving. |
| **pgvector incident memory** | Teams see the same incidents again and again. Reusing a confirmed root cause is faster and nearly free. |
| **Slack as the interface** | On-call engineers already live there. The report, the evidence and the approve button are in one message, on desktop or phone. |
| **OpenTelemetry on the agent itself** | Every tool call and every token is traced, so cost and latency per incident are visible and can be budgeted. |

## How it looks in Slack

The report gives the likely cause, the numbers behind it, the cost of the investigation and the proposed fix. When a similar incident happened before, the agent says so and skips the investigation.

![A Slack incident message from the agent with root cause, evidence and Approve / Reject buttons, followed by the approved rollback and a second incident solved from memory](/images/projects/sre-ai-agent/slack.png "From alert to approved rollback in one thread")

## Features

- **Alert grouping and deduplication** across services, with a 5-minute window.
- **Evidence-first reports**: every claim links to the query or log line it came from, with a confidence score.
- **Log template mining**: tens of thousands of log lines are reduced to a few dozen templates with counts before the model sees them.
- **Deploy correlation**: alerts are matched against Argo CD syncs, so "it started 5 minutes after v1.42" is found automatically.
- **Runbook search**: the agent cites the team's own runbooks rather than inventing procedures.
- **One-click, approved remediation** with a full audit trail.
- **Post-incident notes** saved to memory once a fix is confirmed, so the next occurrence costs almost nothing.

![The audit log: every action, who proposed it, who approved it and the result, including one blocked by the allow-list](/images/projects/sre-ai-agent/audit.png "The audit log: who proposed what, who approved it, and what happened")

## Keeping the AI cost low

A naive agent sends every alert, with full logs, to the largest model. In my lab test that cost about **$2.17 per day** for 412 alerts a month. The same alerts cost about **$0.41 per day** with these techniques:

1. **Don't call the model when you don't have to.** Deduplication, grouping and the incident memory cut 412 alerts down to 96 model investigations.
2. **Route by difficulty.** 71% of calls go to the small model for triage. Only 29% need the large one.
3. **Compress the context.** Logs become templates with counts (the Drain algorithm), and metrics become short summaries (min, max, p95, change point) instead of raw series.
4. **Cache the static part of the prompt.** The system prompt and tool definitions are identical on every call, so prompt caching makes them much cheaper after the first call.
5. **Set hard limits.** At most 8 steps and 20k tokens per incident, a monthly hard cap, and warning-level alerts batched every 15 minutes.
6. **Measure everything.** The token meter shows the cost of each incident, so a regression in a prompt is visible the same day.

![The cost dashboard: LLM spend, tokens per incident, alerts versus model calls, memory hit rate, a breakdown of where the savings come from and the model routing split](/images/projects/sre-ai-agent/cost.png "Cost & usage: where each saving comes from")

## Delivery

The agent is packaged as a container and deployed with a **Helm** chart. **Terraform** creates the database, the Redis instance and the identity it runs under, and a **GitHub Actions** pipeline lints, tests and scans the image before Argo CD rolls it out. The prompts and tool definitions are versioned in Git and tested against a set of recorded incidents, so a prompt change is reviewed like any other code change.

## Result

- **About 3 minutes from alert to root cause** on the incidents in the test set, instead of the first 15 to 20 minutes of manual digging.
- **78% fewer tokens per incident** and about **81% lower LLM spend** than a naive agent on the same alerts.
- **No change to production without a human**, and every action recorded.
- A third of incidents were **solved from memory** at almost no cost.

## What I would do next

- Feed the approve and reject decisions back as an evaluation set, to measure and improve the agent's accuracy over time.
- Add tracing data (Tempo or Jaeger) as another read-only tool for latency incidents across services.
- Let teams write their own allow-listed actions as small, reviewed plugins.
