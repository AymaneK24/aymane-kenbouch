import Link from 'next/link';
import { PROFILE, INTRO, PILLARS } from '@/content/site';
import { getProjects } from '@/lib/content';
import { asset } from '@/lib/base';
import Cover from '@/components/Cover';
import Tech from '@/components/Tech';

// Terminal lines for the hero illustration: [class, text]. They appear one after another.
const TERM: [string, string][] = [
  ['p', '$ git push origin main'],
  ['c', '→ pipeline #2481 started'],
  ['', '  ✓ sast       sonarqube   passed'],
  ['', '  ✓ image      trivy       0 critical'],
  ['', '  ✓ policy     conftest    12/12'],
  ['g', '→ argocd sync  prod/api   healthy'],
  ['', ''],
  ['y', '! alert  HighLatency  api-gateway'],
  ['c', '→ sre-agent investigating…'],
  ['', '  root cause: bad deploy v1.42'],
  ['g', '  rollback proposed · waiting approval'],
];

function Node({ x, y, w = 128, h = 46, t, s, cls = '' }: { x: number; y: number; w?: number; h?: number; t: string; s?: string; cls?: string }) {
  return (
    <g className={`cv-node ${cls}`}>
      <rect x={x} y={y} width={w} height={h} rx={8} />
      <text x={x + 12} y={y + (s ? 20 : 28)}>{t}</text>
      {s ? <text className="s" x={x + 12} y={y + 36}>{s}</text> : null}
    </g>
  );
}

export default function Home() {
  const projects = getProjects();
  const featured = projects.find((p) => p.slug === 'sre-ai-agent');
  const rest = projects.filter((p) => p.slug !== 'sre-ai-agent').slice(0, 3);
  return (
    <>
      <section className="hero">
        <div className="wrap">
          {featured ? (
            <Link className="pill rise" href="/projects/sre-ai-agent/"><span className="dotlive" />New project: <b>AI SRE Agent</b> →</Link>
          ) : null}
          <div className="hero-top">
            <div>
              <h1 className="rise d1">I build cloud platforms that <em>ship safely</em> and fix themselves.</h1>
              <p className="lede rise d2">{INTRO}</p>
              <div className="obs rise d3">
                <Link className="ob fill" href="/projects/">See my projects →</Link>
                <Link className="ob" href="/blog/">Read the blog</Link>
                <a className="ob ghost" href="#how">How I work ↓</a>
              </div>
            </div>
            <div className="who rise d3">
              <img src={asset(PROFILE.photo)} alt={`Portrait of ${PROFILE.name}`} />
              <div><b>{PROFILE.name}</b><span>{PROFILE.role}</span><br /><span>CS Engineer · EMI · {PROFILE.location}</span></div>
            </div>
          </div>

          <div className="stage rise d3" aria-hidden="true">
            <div className="stage-bar"><i /><i /><i /><span>~/platform — terminal · canvas</span></div>
            <div className="stage-grid">
              <div className="term">
                {TERM.map(([c, t], i) => (
                  <div key={i} className={`line ${c}`} style={{ animationDelay: `${0.4 + i * 0.28}s` }}>{t || ' '}</div>
                ))}
                <span className="cursor" />
              </div>
              <div className="canvas">
                <svg viewBox="0 0 640 380" preserveAspectRatio="xMidYMid meet">
                  <path className="cv-edge" d="M150 78 H200" />
                  <path className="cv-edge hl" d="M352 78 H380" />
                  <path className="cv-edge" d="M444 101 V150" />
                  <path className="cv-edge" d="M86 101 V246 H200" />
                  <path className="cv-edge hl" d="M330 269 H380" />
                  <path className="cv-edge hl" d="M444 292 V332 H264 V292" />
                  <Node x={22} y={55} t="git push" s="developer" />
                  <Node x={196} y={55} w={156} t="ci pipeline" s="sast · image · policy" cls="hl" />
                  <Node x={380} y={55} w={130} t="argo cd" s="gitops sync" />
                  <rect className="cv-box" x={360} y={140} width={260} height={90} rx={12} />
                  <text className="cv-lbl" x={372} y={160}>prod · kubernetes</text>
                  <Node x={376} y={170} w={70} h={42} t="api" cls="dash" />
                  <Node x={456} y={170} w={70} h={42} t="web" cls="dash" />
                  <Node x={536} y={170} w={70} h={42} t="db" cls="dash" />
                  <Node x={200} y={246} w={130} t="prometheus" s="alertmanager" />
                  <Node x={380} y={246} w={170} t="sre-agent" s="llm · read-only tools" cls="hl" />
                  <text className="cv-lbl a" x={270} y={352}>rollback · after human approval</text>
                  <text className="cv-lbl" x={160} y={70}>commit</text>
                  <text className="cv-lbl" x={96} y={180}>metrics</text>
                  <text className="cv-lbl" x={334} y={262}>alert</text>
                </svg>
              </div>
            </div>
          </div>

          <nav className="index" aria-label="On this page">
            {PILLARS.map((p, i) => <a key={p.id} href={`#${p.id}`}><small>0{i + 1}</small>{p.short}</a>)}
            <Link href="/projects/"><small>05</small>Projects</Link>
          </nav>
        </div>
      </section>

      <section className="wrap" id="how" style={{ scrollMarginTop: 80 }}>
        {PILLARS.map((p, i) => (
          <div key={p.id} id={p.id} className="feat">
            <div className="n"><b>0{i + 1}</b>/ {p.short}</div>
            <div><h2>{p.title}</h2><p>{p.text}</p></div>
            <div className="tl">{p.tools.map((t) => <Tech key={t} name={t} />)}</div>
          </div>
        ))}
      </section>

      {featured ? (
        <section className="sec wrap">
          <div className="sec-head"><div><span className="lbl">Featured · {featured.year}</span><h2>Latest project</h2></div></div>
          <Link className="featured" href={`/projects/${featured.slug}/`}>
            <div className="img"><Cover cover={featured.cover} title={featured.title} seedKey={featured.slug} /></div>
            <div className="body">
              <span className="lbl">{featured.categories.join(' · ')}</span>
              <h3>{featured.title}</h3>
              <p>{featured.summary}</p>
              {featured.kpis.length ? (
                <div className="kpis">{featured.kpis.map((k) => <div key={k.label} className="kpi"><b>{k.value}</b><span>{k.label}</span></div>)}</div>
              ) : null}
              <div className="tags">{featured.tags.slice(0, 6).map((t) => <Tech key={t} name={t} size="sm" />)}</div>
              <span className="go">Read the case study →</span>
            </div>
          </Link>
        </section>
      ) : null}

      <section className="wrap" style={{ paddingBottom: 'clamp(56px, 9vw, 112px)' }}>
        <div className="sec-head">
          <div><span className="lbl">Selected work</span><h2>More projects</h2></div>
          <Link className="ob sm" href="/projects/">All projects →</Link>
        </div>
        <div className="cards">
          {rest.map((p) => (
            <Link key={p.slug} className="pc" href={`/projects/${p.slug}/`}>
              <div className="img"><Cover cover={p.cover} title={p.title} seedKey={p.slug} /></div>
              <div className="body">
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                <div className="tags">{p.tags.slice(0, 3).map((t) => <Tech key={t} name={t} size="sm" />)}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap">
        <div className="cta">
          <div><h2>Let’s build something reliable.</h2><p>Open to DevSecOps, SRE and cloud engineering roles, remote or on site.</p></div>
          <div className="obs"><Link className="ob fill" href="/contact/">Get in touch →</Link><a className="ob" href={asset(PROFILE.resume)} download>Download resume</a></div>
        </div>
      </section>
    </>
  );
}
