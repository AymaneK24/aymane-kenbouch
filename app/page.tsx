import Link from 'next/link';
import { PROFILE, INTRO, PILLARS } from '@/content/site';
import { getProjects } from '@/lib/content';
import { asset } from '@/lib/base';
import Cover from '@/components/Cover';
import Crayon, { type Scene } from '@/components/Crayon';
import Dots from '@/components/Dots';

export default function Home() {
  const projects = getProjects();
  const featured = projects.find((p) => p.slug === 'root-cause-console');
  const rest = projects.filter((p) => p.slug !== 'root-cause-console').slice(0, 3);
  return (
    <>
      <Dots ids={['top', ...PILLARS.map((p) => p.id), 'work']} />
      <section className="hero wrap" id="top">
        <div className="hero-top">
          <div className="hero-text">
            <h1 className="rise">I turn business needs into cloud systems that are <em>secure, scalable</em> and simple to run.</h1>
            <p className="lede rise d1">{INTRO}</p>
          </div>
          <img className="hero-photo rise d2" src={asset(PROFILE.photo)} alt={`Portrait of ${PROFILE.name}`} />
        </div>
        <div className="obs rise d2">
          <Link className="ob fill" href="/projects/">See my projects</Link>
          <a className="ob" href={asset(PROFILE.resume)} download>Download resume</a>
        </div>
        <a className="more" href="#build">See how I work<span aria-hidden="true">↓</span></a>
      </section>

      <div className="wrap">
        {PILLARS.map((p) => (
          <section key={p.id} id={p.id} className="chapter">
            <div>
              <h2>{p.short}</h2>
              <p><b>{p.title}.</b> {p.text}</p>
              <p className="tools">{p.tools.join(' · ')}</p>
              <span className="hand">{p.note}</span>
            </div>
            <div className="art"><Crayon scene={p.id as Scene} /></div>
          </section>
        ))}
      </div>

      {featured ? (
        <section className="sec wrap" id="work">
          <div className="feature">
            <div className="meta"><span className="cats">Latest project</span><span>{featured.categories.join(' · ')}</span><span>{featured.year}</span></div>
            <h3><Link href={`/projects/${featured.slug}/`}>{featured.title}</Link></h3>
            <p className="lede">{featured.summary}</p>
            {featured.kpis.length ? <div className="kpis">{featured.kpis.map((k) => <div key={k.label} className="kpi"><b>{k.value}</b><span>{k.label}</span></div>)}</div> : null}
            <div className="obs">
              <Link className="ob fill" href={`/projects/${featured.slug}/`}>Read the case study</Link>
              {featured.demo ? <Link className="ob accent" href={featured.demo}>Open the live demo →</Link> : null}
            </div>
            <Link className="frame" href={`/projects/${featured.slug}/`} aria-label={featured.title} tabIndex={-1}><Cover cover={featured.cover} title={featured.title} seedKey={featured.slug} /></Link>
          </div>
        </section>
      ) : null}

      <section className="wrap">
        <div className="sec-head"><h2>More projects</h2><Link className="more" href="/projects/">All projects →</Link></div>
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
        <Crayon scene="cta" />
        <h2>Let’s build something reliable.</h2>
        <p>Open to DevSecOps, SRE and cloud engineering roles, remote or on site.</p>
        <div className="obs"><Link className="ob fill" href="/contact/">Get in touch</Link><a className="ob" href={asset(PROFILE.resume)} download>Download resume</a></div>
      </section>
    </>
  );
}
