import Link from 'next/link';
import { PROFILE, INTRO, PILLARS } from '@/content/site';
import { getProjects } from '@/lib/content';
import { asset } from '@/lib/base';
import Cover from '@/components/Cover';
import Motion from '@/components/Motion';
import Dots from '@/components/Dots';

export default function Home() {
  const projects = getProjects();
  const featured = projects.find((p) => p.slug === 'root-cause-console');
  const rest = projects.filter((p) => p.slug !== 'root-cause-console').slice(0, 3);
  return (
    <>
      <Dots ids={['top', 'products', ...PILLARS.map((p) => p.id), 'work']} />
      <section className="hero wrap" id="top">
        <h1 className="rise">I build cloud platforms that <em>ship safely</em> and explain their own failures.</h1>
        <p className="lede rise d1">{INTRO}</p>
        <div className="obs rise d2">
          <Link className="ob fill" href="/projects/">See my projects</Link>
          <a className="ob" href={asset(PROFILE.resume)} download>Download resume</a>
        </div>
        <a className="more" href="#build">See how I work<span aria-hidden="true">↓</span></a>
      </section>

      {featured ? (
        <section className="wrap products" id="products">
          <div className="sec-head"><h2>My products</h2></div>
          <article className="product">
            <div className="product-body">
              <div className="product-id">
                <svg className="product-logo" viewBox="0 0 64 64" aria-hidden="true">
                  <rect width="64" height="64" rx="15" fill="#15181f" />
                  <path d="M14 46l12-6 8 4 10-18" fill="none" stroke="#f4f2ed" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="47" cy="19" r="6.4" fill="#e5484d" />
                </svg>
                <div>
                  <h3>Root Cause Console</h3>
                  <span className="product-kind">AI SRE agent · self-hosted</span>
                </div>
              </div>
              <p className="product-tag">Find the cause, not just the fix.</p>
              <p>Watches Prometheus, Loki, Kubernetes, CloudWatch and Azure Monitor, investigates incidents with its own read-only queries, and answers with the cause, the charts behind it and a confidence level. It never changes production.</p>
              {featured.kpis.length ? <div className="kpis">{featured.kpis.map((k) => <div key={k.label} className="kpi"><b>{k.value}</b><span>{k.label}</span></div>)}</div> : null}
              <div className="obs">
                {featured.demo ? <Link className="ob accent" href={featured.demo}>Open the live demo →</Link> : null}
                <Link className="ob" href={`/projects/${featured.slug}/`}>Read the case study</Link>
              </div>
            </div>
            <Link className="product-shot" href={featured.demo || `/projects/${featured.slug}/`} aria-label="Open the live demo of Root Cause Console" tabIndex={-1}>
              <span className="bbar"><i /><i /><i /></span>
              <img src={asset('/images/projects/root-cause-console/overview.jpg')} alt="The Root Cause Console overview: alerts firing, cluster health and golden signals" loading="lazy" />
            </Link>
          </article>
        </section>
      ) : null}

      <div className="wrap">
        {PILLARS.map((p, i) => (
          <section key={p.id} id={p.id} className="chapter">
            <div className="ch-text">
              <h2>{p.short}</h2>
              <div>
                <p><b>{p.title}.</b> {p.text}</p>
                <p className="tools">{p.tools.join(' · ')}</p>
                <span className="hand">{p.note}</span>
              </div>
            </div>
            <Motion scene={(i + 1) as 1 | 2 | 3 | 4} />
          </section>
        ))}
      </div>


      <section className="wrap sec" id="work">
        <div className="sec-head"><h2>Projects</h2><Link className="more" href="/projects/">All projects →</Link></div>
        <div className="items">
          {rest.map((p) => (
            <article key={p.slug} className="item">
              <div>
                <div className="meta"><span className="cats">{p.categories.join(' · ')}</span><span>{p.year}</span></div>
                <h3><Link href={`/projects/${p.slug}/`}>{p.title}</Link></h3>
                <p>{p.summary}</p>
              </div>
              <Link className="frame" href={`/projects/${p.slug}/`} aria-label={p.title} tabIndex={-1}><Cover cover={p.cover} title={p.title} seedKey={p.slug} /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="cta wrap">
        <h2>Let’s build something reliable.</h2>
        <p>Open to DevSecOps, SRE and cloud engineering roles, remote or on site.</p>
        <div className="obs"><Link className="ob fill" href="/contact/">Get in touch</Link><a className="ob" href={asset(PROFILE.resume)} download>Download resume</a></div>
      </section>
    </>
  );
}
