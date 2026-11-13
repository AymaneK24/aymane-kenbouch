'use client';
// A guided demo of Root Cause Console with sample data from a fictional company, Kestrelle.
// It rebuilds the console's screens with fixed data; nothing here talks to a server.
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type Step = { title: string; text: string; screen: Screen; url: string };
type Screen = 'overview' | 'noise' | 'pick' | 'queries' | 'evidence' | 'answer' | 'alert' | 'cost';

const STEPS: Step[] = [
  { screen: 'overview', url: 'overview', title: 'It sees problems as they start', text: 'The console polls Prometheus, Loki and the cluster on its own. At 22:16 checkout errors jump and payments-api starts crash-looping. The overview says it in plain words, before anyone opens Grafana.' },
  { screen: 'noise', url: 'organization/noise', title: 'One message, not 47 pages', text: 'In 20 minutes, 47 alert events fired. Grouping, a grace period and flapping checks turned them into one message. Nothing is hidden in the console; only the noise is held back.' },
  { screen: 'pick', url: 'investigate', title: 'You choose what the model sees', text: 'Tick the problems to investigate and ask in plain words. Only those problems, with their logs, metrics and cluster state, go to the model.' },
  { screen: 'queries', url: 'investigate/18', title: 'The model runs its own queries', text: 'It forms a hypothesis and tests it: PromQL, pod logs, the Service behind the database, recent changes. Nine tools, all read-only. None of them can change anything.' },
  { screen: 'evidence', url: 'investigate/18#evidence', title: 'Every claim comes with proof', text: 'Each query the answer cites is run again and every number is compared with the data. The chart is drawn from the same query, so anyone can check it.' },
  { screen: 'answer', url: 'investigate/18#answer', title: 'A root cause, not a guess', text: 'A Helm upgrade renamed the database pods’ label, so the Service selects nothing. The answer gives the evidence, an explanation it ruled out, and a fix for a person to apply.' },
  { screen: 'alert', url: 'organization/channels', title: 'The alert already knows why', text: 'The on-call engineer gets the cause with the alert, in Slack, Teams, Google Chat or email, with the full report as a PDF. Messages a channel refuses are retried.' },
  { screen: 'cost', url: 'organization/usage', title: 'Cheap to run', text: 'The repeated part of each round is cached, and a cheaper model runs the query rounds. This investigation cost about five cents.' },
];

const NAV = ['Overview', 'Projects', 'Investigate', 'Workflows', 'Logs', 'Connections', 'Organization'];
const navFor: Record<Screen, string> = { overview: 'Overview', noise: 'Organization', pick: 'Investigate', queries: 'Investigate', evidence: 'Investigate', answer: 'Investigate', alert: 'Organization', cost: 'Organization' };

function Logo() {
  return <svg viewBox="0 0 28 28" width="24" height="24" aria-hidden="true"><path d="M3 22l6-3 4 2 5-9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /><circle cx="21" cy="8" r="3.4" fill="#e5484d" /></svg>;
}
const Warn = () => <span className="ic warn" aria-label="warning">!</span>;
const Crit = () => <span className="ic crit" aria-label="critical">▲</span>;
const Ok = () => <span className="ic ok" aria-label="resolved">✓</span>;

/* ---------- screens ---------- */

function Overview() {
  return (
    <div className="pad">
      <div className="two">
        <div>
          <h1 className="big">3 alerts are firing. 1 target is down. 2 Kubernetes workloads are failing.</h1>
          <p className="soft">Watching <b>26 targets</b> on <b>prom-prod</b> and <b>loki-prod</b>. Live context version <b>18</b> updated just now and holds <b>33 signals</b>.</p>
          <button className="btn dark" tabIndex={-1}>Start an investigation</button>
        </div>
        <div>
          <div className="tabs"><span className="on">Cluster</span><span>Metrics</span><span>Logs</span><span className="muted">Cluster</span><span className="sel">prod-eu-west (main)</span></div>
          <p className="soft"><b>prod-eu-west</b>, 10 namespaces</p>
          <div className="stats">
            <div><b className="red">36 / 38</b><span>Pods running and ready</span></div>
            <div><b>19 / 21</b><span>Deployments fully available</span></div>
            <div><b>6 / 6</b><span>Nodes ready</span></div>
            <div><b>14</b><span>Container restarts</span></div>
          </div>
          <h4>Latest warnings</h4>
          <ul className="rows">
            <li><Warn /><div><b>BackOff: Pod/payments-api-7d9f6c5b8d-x2k4q</b><small>Back-off restarting failed container app</small></div><time>2 min ago</time></li>
            <li><Warn /><div><b>Unhealthy: Pod/checkout-api-5c8f7d6b9-p9m2t</b><small>Readiness probe failed: HTTP probe failed with statuscode: 503</small></div><time>3 min ago</time></li>
          </ul>
        </div>
      </div>
      <h3 className="sh">Golden signals</h3>
      <div className="stats four">
        <div><span>Latency</span><b>612 ms</b><small>Response time, p99</small></div>
        <div><span>Traffic</span><b>388 req/s</b><small>Request rate</small></div>
        <div className="hl-target"><span>Errors</span><b className="red">4.9%</b><small>Failed requests, over its limit of 1%</small></div>
        <div><span>Saturation</span><b>61%</b><small>Memory use</small></div>
      </div>
      <div className="two">
        <div className="hl-target">
          <h3 className="sh">Needs attention</h3>
          <ul className="rows att">
            <li><Crit /><div><b>HighErrorRate <em>critical alert</em></b><small>checkout-api: 4.9% of requests fail. Firing since 3 min ago.</small></div><span className="pills"><i>Runbooks</i><i>Investigate</i></span></li>
            <li><Warn /><div><b>Deployment payments/payments-api crash-looping</b><small>6 restarts, exit code 1. The application exits on start: it can’t reach its database.</small></div><span className="pills"><i>Runbooks</i><i>Investigate</i></span></li>
            <li><Warn /><div><b>Target down: 10.244.3.19:8080</b><small>prom-prod/payments-api. Down since 2 min ago.</small></div><span className="pills"><i>Investigate</i></span></li>
          </ul>
        </div>
        <div>
          <h3 className="sh">What changed</h3>
          <ul className="rows">
            <li><Warn /><div><b>Failed requests are over their limit: job=checkout-api</b></div><time>3 min ago</time></li>
            <li><Warn /><div><b>Response time, p99 is unusual: job=checkout-api</b></div><time>3 min ago</time></li>
            <li><Ok /><div><b>Helm upgrade payments-db 3.8.0 to prod-eu-west</b></div><time>5 min ago</time></li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function Noise() {
  return (
    <div className="pad">
      <h1 className="org">Kestrelle</h1>
      <div className="subtabs"><span>Usage</span><span>Members</span><span>Channels</span><span className="on">Noise control</span><span>Security policies</span></div>
      <h3 className="sh">Noise control</h3>
      <p className="soft">Every problem passes these checks before anyone is messaged. Nothing is hidden in the console: only the messages are held back.</p>
      <div className="stats six hl-target">
        <div><b>47</b><span>Alert events, last 20 min</span></div>
        <div><b className="green">1</b><span>Message sent</span></div>
        <div><b>31</b><span>Sent together with another problem</span></div>
        <div><b>9</b><span>Cleared within the grace period</span></div>
        <div><b>4</b><span>Flapping, kept quiet</span></div>
        <div><b>2</b><span>Marked expected</span></div>
      </div>
      <h3 className="sh">Messages sent</h3>
      <table className="tbl">
        <thead><tr><th>Time</th><th>Channel</th><th>Message</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>22:19</td><td>#incidents (Slack)</td><td>3 problems on prod-eu-west: HighErrorRate on checkout-api and 2 others, with the root cause</td><td className="green">Delivered</td></tr>
          <tr><td>22:19</td><td>oncall@kestrelle (email)</td><td>Same message, with the investigation report as a PDF</td><td className="green">Delivered</td></tr>
        </tbody>
      </table>
      <h3 className="sh">Settings</h3>
      <div className="form">
        <label>Grace period<span className="field">2 minutes</span></label>
        <label>Group problems that start within<span className="field">10 minutes</span></label>
        <label>Most messages per channel each hour<span className="field">12</span></label>
        <label className="chk"><span className="box on" />Respect false-alarm verdicts</label>
      </div>
    </div>
  );
}

function Pick({ t }: { t: number }) {
  const question = 'Why is checkout failing since 22:16, and is payments-api the cause?';
  const typed = question.slice(0, Math.max(0, Math.min(question.length, Math.floor((t - 1400) / 28))));
  const tick1 = t > 500, tick2 = t > 1000;
  return (
    <div className="pad">
      <div className="inv">
        <div>
          <h1 className="big sm">New investigation</h1>
          <p className="soft">Describe the problem in your words. The latest live context goes with your prompt.</p>
          <div className="ask hl-target">
            <div className="ta">{typed}<span className="caret" /></div>
            <div className="ask-bar">
              <span className="sel">claude-sonnet</span>
              <span className="chk"><span className="box on" />Let the model run queries</span>
              <span className="seg"><i className="on">Short answer</i><i>Full report</i></span>
              <button className={`btn dark ${typed.length === question.length ? 'pulse' : ''}`} tabIndex={-1}>Investigate</button>
            </div>
          </div>
          <p className="soft small">Workflows for people to review: <u>Error rate is high</u>, <u>Containers keep restarting</u>, <u>Service has no endpoints</u></p>
        </div>
        <aside className="ctx">
          <h2>Live context</h2>
          <p className="soft small">Version 18, updated just now from prom-prod, loki-prod and prod-eu-west.</p>
          <h4>Problems right now (5)</h4>
          <p className="soft small">Tick the problems to investigate. Only they, and their logs, metrics and cluster state, go to the model.</p>
          <ul className="picks">
            <li className={tick1 ? 'on' : ''}><span className={`box ${tick1 ? 'on' : ''}`} /><div><b>Alert firing: HighErrorRate</b><small>alert · checkout-api</small></div></li>
            <li className={tick2 ? 'on' : ''}><span className={`box ${tick2 ? 'on' : ''}`} /><div><b>Deployment payments/payments-api crash-looping (6 restarts, exit code 1) (prod-eu-west)</b><small>The application exits on start: connection refused on 10.0.41.17:5432.</small></div></li>
            <li><span className="box" /><div><b>Target down: 10.244.3.19:8080 (prom-prod/payments-api)</b><small>target</small></div></li>
            <li><span className="box" /><div><b>Response time, p99 is unusual: job=checkout-api</b><small>signal</small></div></li>
            <li><span className="box" /><div><b>Memory use is over its limit: instance=10.42.0.11:9100</b><small>signal · flapping, kept quiet</small></div></li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

const QUERIES: { tool: string; args: string; result: string }[] = [
  { tool: 'run_range_query', args: 'sum by (job) (rate(http_requests_total{code=~"5.."}[5m])) / sum by (job) (rate(http_requests_total[5m]))', result: 'checkout-api 0.3% → 4.9% from 22:16. Other services under 0.4%.' },
  { tool: 'get_kubernetes_state', args: 'namespace=payments', result: 'payments-api 0/2 ready, CrashLoopBackOff, 6 restarts. postgres-primary StatefulSet 1/1 ready.' },
  { tool: 'get_pod_logs', args: 'payments/payments-api-7d9f6c5b8d-x2k4q, previous=true', result: '“dial tcp 10.0.41.17:5432: connect: connection refused”, then “FATAL: cannot start without a database”.' },
  { tool: 'describe_object', args: 'service/postgres-primary -n payments', result: 'Selector app=postgres-primary matches 0 pods. Endpoints: none.' },
  { tool: 'describe_object', args: 'statefulset/postgres-primary -n payments', result: 'Pod labels: app.kubernetes.io/name=postgres-primary. No “app” label.' },
  { tool: 'get_recent_changes', args: 'last 60 min', result: '22:14 Helm upgrade payments-db 3.7.2 → 3.8.0 (GitHub deployment by ci-bot).' },
  { tool: 'search_past_investigations', args: 'service no endpoints, selector', result: 'Aug 14: “orders-db unreachable after chart upgrade”. Confirmed cause: selector mismatch.' },
];

function Queries({ t }: { t: number }) {
  const shown = Math.min(QUERIES.length, Math.floor(t / 900) + 1);
  const done = shown === QUERIES.length && t > QUERIES.length * 900 + 600;
  return (
    <div className="pad narrowc">
      <div className="bubble">Why is checkout failing since 22:16, and is payments-api the cause?</div>
      <p className="soft small">claude-sonnet, focused on 2 problems, context version 18, {shown} queries run{done ? ', 31,204 tokens, $0.05, 41 s' : '…'}</p>
      <div className="calls hl-target">
        {QUERIES.slice(0, shown).map((q, i) => (
          <div key={i} className="call">
            <div className="call-h"><span className="tname">{q.tool}</span><span className="ro">read-only</span></div>
            <code>{q.args}</code>
            <p>{q.result}</p>
          </div>
        ))}
        {!done ? <div className="thinking"><span /><span /><span /> The model is checking its hypothesis</div> : <div className="thinking done">Writing the answer, then checking every cited query again</div>}
      </div>
    </div>
  );
}

function Chart() {
  const x = (m: number) => 60 + (m / 30) * 640;
  const y = (v: number) => 230 - (v / 6) * 200;
  const series: { name: string; color: string; pts: number[] }[] = [
    { name: 'checkout-api', color: '#d0312d', pts: [0.3, 0.3, 0.2, 0.3, 0.3, 0.3, 0.4, 0.3, 2.8, 4.6, 4.9, 4.8, 4.9, 5.0, 4.9, 4.9] },
    { name: 'payments-api', color: '#2b6cd8', pts: [0.1, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1] },
    { name: 'catalog-api', color: '#2f8a54', pts: [0.2, 0.3, 0.2, 0.2, 0.3, 0.2, 0.2, 0.3, 0.2, 0.3, 0.2, 0.2, 0.3, 0.2, 0.2, 0.3] },
  ];
  return (
    <svg viewBox="0 0 720 270" className="chart" role="img" aria-label="Failed requests per service: checkout-api jumps from 0.3% to 4.9% at 22:16, over its 1% limit">
      {[0, 2, 4, 6].map((v) => <g key={v}><line x1="60" x2="700" y1={y(v)} y2={y(v)} stroke="#d9dade" /><text x="50" y={y(v) + 4} textAnchor="end">{v}%</text></g>)}
      {['22:00', '22:10', '22:20', '22:30'].map((l, i) => <text key={l} x={x(i * 10)} y="255" textAnchor="middle">{l}</text>)}
      <line x1="60" x2="700" y1={y(1)} y2={y(1)} stroke="#d0312d" strokeDasharray="5 5" />
      <text x="696" y={y(1) - 6} textAnchor="end" fill="#d0312d">limit 1%</text>
      <line x1={x(14)} x2={x(14)} y1="30" y2="230" stroke="#8b6914" strokeDasharray="3 4" />
      <text x={x(14) + 6} y="42" fill="#8b6914">22:14 Helm upgrade payments-db</text>
      {series.map((s) => <polyline key={s.name} fill="none" stroke={s.color} strokeWidth="2.4" strokeLinejoin="round" points={s.pts.map((v, i) => `${x(i * 2)},${y(v)}`).join(' ')} />)}
    </svg>
  );
}

function Evidence() {
  return (
    <div className="pad narrowc">
      <div className="conf hl-target"><b className="green">Confidence after checks: High</b><span>6 of 6 cited numbers match the data. 4 cited queries were run again and returned the same result.</span></div>
      <div className="panel">
        <div className="panel-h"><b>Failed requests</b><span>prom-prod · last 30 min</span><span className="pills"><i>Open query</i></span></div>
        <code className="q">sum by (job) (rate(http_requests_total{'{'}code=~&quot;5..&quot;{'}'}[5m])) / sum by (job) (rate(http_requests_total[5m]))</code>
        <Chart />
        <table className="tbl small"><thead><tr><th>Series</th><th>Last</th><th>Min</th><th>Max</th></tr></thead>
          <tbody><tr><td><i className="sw" style={{ background: '#d0312d' }} />checkout-api</td><td className="red">4.9%</td><td>0.2%</td><td>5.0%</td></tr><tr><td><i className="sw" style={{ background: '#2b6cd8' }} />payments-api</td><td>0.1%</td><td>0.1%</td><td>0.2%</td></tr><tr><td><i className="sw" style={{ background: '#2f8a54' }} />catalog-api</td><td>0.3%</td><td>0.2%</td><td>0.3%</td></tr></tbody></table>
      </div>
      <div className="panel">
        <div className="panel-h"><b>Logs</b><span>loki-prod · payments/payments-api · previous container</span></div>
        <pre className="logs">{`22:16:03  INFO  starting payments-api 2.3.1
22:16:03  INFO  connecting to postgres-primary:5432
22:16:08  ERROR dial tcp 10.0.41.17:5432: connect: connection refused
22:16:08  FATAL cannot start without a database
22:16:08  exit code 1`}</pre>
      </div>
    </div>
  );
}

function Answer() {
  return (
    <div className="pad narrowc ans">
      <h1 className="big sm">payments-api can’t reach its database on prod-eu-west</h1>
      <div className="status"><label>Status<span className="field">Open</span></label><label className="grow">Confirmed root cause<span className="field muted">What was the real cause? Future investigations can find this.</span></label></div>
      <h3>Summary</h3>
      <p><b>checkout-api</b> fails 4.9% of requests because <b>payments-api</b> in <code>payments</code> is crash-looping: it can’t reach its database.</p>
      <div className="hl-target">
        <h3>Likely root cause</h3>
        <p>The Helm upgrade of <b>payments-db 3.8.0</b> at 22:14 renamed the database pods’ label from <code>app=postgres-primary</code> to <code>app.kubernetes.io/name=postgres-primary</code>. The Service <code>postgres-primary</code> still selects <code>app=postgres-primary</code>, so it matches 0 pods and every connection is refused.</p>
      </div>
      <h3>Evidence</h3>
      <ul>
        <li>The crashed container’s last lines: <code>connect: connection refused</code> on 10.0.41.17:5432, then <code>FATAL: cannot start without a database</code>.</li>
        <li>Service <code>postgres-primary</code> matches 0 pods; the StatefulSet’s pods are ready.</li>
        <li>checkout-api errors rose from 0.3% to 4.9% at 22:16, two minutes after the upgrade.</li>
      </ul>
      <h3>Competing explanation</h3>
      <p>A bad payments-api 2.3.1 release. Ruled out: that version has run since Monday, and it starts normally until the database refuses the connection.</p>
      <h3>Suggested remediation</h3>
      <ul><li>Roll back with <code>helm rollback payments-db -n payments</code>, or update the Service selector to the new label. Risk: low. Undo: upgrade again.</li></ul>
      <div className="obs2"><button className="btn" tabIndex={-1}>Download report (PDF)</button><button className="btn" tabIndex={-1}>Draft a remediation workflow</button><span className="soft small">Drafts need a person’s review, and this system never runs them.</span></div>
    </div>
  );
}

function Alert() {
  return (
    <div className="pad alerts">
      <div className="chat hl-target">
        <div className="chat-h"># incidents</div>
        <div className="msg">
          <span className="av"><Logo /></span>
          <div>
            <p className="who"><b>Root Cause Console</b> <span>APP 22:19</span></p>
            <div className="card">
              <p><b>🔴 3 problems on prod-eu-west</b>: HighErrorRate on checkout-api (4.9% of requests fail) and 2 others.</p>
              <p><b>Likely root cause</b> (confidence after checks: high): the payments-db 3.8.0 Helm upgrade at 22:14 renamed the database pods’ label, so Service <code>postgres-primary</code> selects 0 pods and payments-api can’t connect.</p>
              <p><b>Suggested fix</b>: <code>helm rollback payments-db -n payments</code></p>
              <p className="ro">Read-only notification. Root Cause Console didn’t change anything.</p>
              <span className="pills"><i>Open the investigation</i></span>
            </div>
          </div>
        </div>
      </div>
      <div className="mail">
        <div className="mail-h"><Logo /><b>3 problems on prod-eu-west: HighErrorRate and others</b><span>Automatic investigation for Kestrelle</span></div>
        <dl><dt>Status</dt><dd>Critical, still firing when this was sent</dd><dt>Started</dt><dd>12 Nov 2026 22:16 UTC</dd><dt>AI confidence after checks</dt><dd>High</dd></dl>
        <p className="att-file">📎 investigation-18.pdf</p>
      </div>
    </div>
  );
}

function Cost() {
  return (
    <div className="pad">
      <h1 className="org">Kestrelle</h1>
      <div className="subtabs"><span className="on">Usage</span><span>Members</span><span>Channels</span><span>Noise control</span><span>Security policies</span></div>
      <h3 className="sh">This investigation</h3>
      <div className="stats six hl-target">
        <div><b>$0.05</b><span>Cost</span></div>
        <div><b>31,204</b><span>Tokens</span></div>
        <div><b className="green">64%</b><span>Input read from cache</span></div>
        <div><b>7</b><span>Queries run</span></div>
        <div><b>5</b><span>Query rounds on the cheaper model</span></div>
        <div><b>41 s</b><span>Time to answer</span></div>
      </div>
      <h3 className="sh">AI use this month</h3>
      <div className="stats six">
        <div><b>$3.12</b><span>Spent</span></div>
        <div><b>$2.40</b><span>Saved by prompt caching</span></div>
        <div><b>58</b><span>Investigations</span></div>
        <div><b>$250</b><span>Monthly budget</span></div>
      </div>
      <table className="tbl"><thead><tr><th>Model</th><th>Used for</th><th>Calls</th><th>Tokens in</th><th>Cost</th></tr></thead>
        <tbody><tr><td>claude-sonnet</td><td>Answers</td><td>58</td><td>612,480</td><td>$2.71</td></tr><tr><td>claude-haiku</td><td>Query rounds</td><td>241</td><td>1,804,112</td><td>$0.41</td></tr><tr><td>qwen2.5:14b (Ollama)</td><td>Local workspace</td><td>36</td><td>402,955</td><td>$0</td></tr></tbody></table>
    </div>
  );
}

/* ---------- the tour ---------- */

export default function RccDemo() {
  const [i, setI] = useState(0);
  const [t, setT] = useState(0);
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get('step'));
    if (n >= 1 && n <= STEPS.length) setI(n - 1);
  }, []);
  useEffect(() => {
    try { const u = new URL(window.location.href); u.searchParams.set('step', String(i + 1)); window.history.replaceState(null, '', u); } catch {}
    setT(0);
    const start = Date.now();
    const h = window.setInterval(() => setT(Date.now() - start), 100);
    const stop = window.setTimeout(() => window.clearInterval(h), 9000);
    return () => { window.clearInterval(h); window.clearTimeout(stop); };
  }, [i]);
  const go = useCallback((d: number) => setI((v) => Math.max(0, Math.min(STEPS.length - 1, v + d))), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);
  const s = STEPS[i];
  const last = i === STEPS.length - 1;
  return (
    <div className="demo">
      <div className="tour" aria-live="polite">
        <div className="tour-n">{String(i + 1).padStart(2, '0')} <span>/ {String(STEPS.length).padStart(2, '0')}</span></div>
        <div className="tour-t"><h2>{s.title}</h2><p>{s.text}</p></div>
        <div className="tour-b">
          <button className="ob" onClick={() => go(-1)} disabled={i === 0}>← Back</button>
          {last ? <Link className="ob accent" href="/projects/root-cause-console/">Read the case study</Link> : <button className="ob accent" onClick={() => go(1)}>Next →</button>}
        </div>
        <div className="tour-dots">{STEPS.map((x, k) => <button key={k} className={k === i ? 'on' : k < i ? 'seen' : ''} onClick={() => setI(k)} aria-label={`Step ${k + 1}: ${x.title}`} />)}</div>
      </div>
      <div className="browser">
        <div className="bbar"><i /><i /><i /><span>rootcause.kestrelle.example/{s.url}</span><em>Sample data</em></div>
        <div className="rcc" key={i}>
          <header className="rnav">
            <span className="rbrand"><Logo />Root Cause</span>
            <nav>{NAV.map((n) => <span key={n} className={n === navFor[s.screen] ? 'on' : ''}>{n}</span>)}</nav>
            <span className="rme"><i className="live" />Live<span className="hide-s">claude-sonnet</span><span className="hide-s">Aymane Kenbouch</span></span>
          </header>
          {s.screen === 'overview' && <Overview />}
          {s.screen === 'noise' && <Noise />}
          {s.screen === 'pick' && <Pick t={t} />}
          {s.screen === 'queries' && <Queries t={t} />}
          {s.screen === 'evidence' && <Evidence />}
          {s.screen === 'answer' && <Answer />}
          {s.screen === 'alert' && <Alert />}
          {s.screen === 'cost' && <Cost />}
        </div>
      </div>
    </div>
  );
}
