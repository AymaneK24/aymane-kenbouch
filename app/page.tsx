import Link from 'next/link';
import { PROFILE, LAYERS, ALSO, EXPERIENCE, CERTS, EDUCATION } from '@/content/site';
import { getProjects } from '@/lib/content';
import { asset } from '@/lib/base';
import ProjectList from '@/components/ProjectList';

const FLAGSHIP = 'root-cause-console';

export default function Home() {
  const projects = getProjects();
  const flagship = projects.find((p) => p.slug === FLAGSHIP);
  const title = (slug: string) => projects.find((p) => p.slug === slug)?.title;
  return (
    <>
      <div className="hero">
        <div className="wrap">
          <div className="hero-text">
            <h1><b>{PROFILE.name}</b> {PROFILE.role}</h1>
            <p>{PROFILE.intro}</p>
            <p>{PROFILE.looking}</p>
            <p className="actions">
              <a className="button" href={`mailto:${PROFILE.email}`}>Email me</a>
              <a href={asset(PROFILE.resume)}>Resume (PDF)</a>
              <a href={PROFILE.linkedin}>LinkedIn</a>
              <a href={PROFILE.github}>GitHub</a>
            </p>
          </div>
          <img src={asset(PROFILE.photo)} width={640} height={640} alt={`Portrait of ${PROFILE.name}`} />
        </div>
      </div>

      <section className="wrap sec">
        <h2>What I harden</h2>
        <div>
          <table className="layers">
            <thead><tr><th scope="col">Layer</th><th scope="col">What I do</th><th scope="col">Case studies</th></tr></thead>
            <tbody>
              {LAYERS.map((l) => (
                <tr key={l.layer}>
                  <th scope="row">{l.layer}</th>
                  <td>{l.how}<span className="muted">{l.tools}</span></td>
                  <td>{l.see.filter(title).map((s) => <Link key={s} href={`/projects/${s}/`}>{title(s)}</Link>)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>{ALSO}</p>
        </div>
      </section>

      <section className="wrap sec" id="experience">
        <h2>Experience</h2>
        <div className="jobs">
          {EXPERIENCE.map((j) => (
            <article key={j.company}>
              <h3>{j.company}</h3>
              {j.roles.map((r) => <p key={r.title} className="role"><b>{r.title}</b><span>{r.dates}</span></p>)}
              <ul>{j.points.map((x) => <li key={x}>{x}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap sec" id="projects">
        <h2>Projects</h2>
        <div>
          {flagship ? (
            <article className="flagship">
              <h3><Link href={`/projects/${flagship.slug}/`}>{flagship.title}</Link></h3>
              <p>{flagship.summary}</p>
              <p className="muted">{flagship.year}. {flagship.tags.slice(0, 6).join(', ')}.</p>
              <figure>
                <img src={asset('/images/projects/root-cause-console/overview.jpg')} width={1600} height={1111} loading="lazy" alt="Root Cause Console overview: five alerts firing, one target down, seven Kubernetes workloads failing, with the latest cluster warnings" />
                <figcaption>The overview screen, with sample data. <Link href={flagship.demo}>Try the interactive demo</Link></figcaption>
              </figure>
            </article>
          ) : null}
          <ProjectList projects={projects.filter((p) => p.slug !== FLAGSHIP)} />
        </div>
      </section>

      <section className="wrap sec">
        <h2>Certifications</h2>
        <ul className="plain rows">
          {CERTS.map((c) => <li key={c.name}><b>{c.issuer}</b><span>{c.name}</span><a href={c.verify} aria-label={`Verify ${c.issuer} ${c.name}`}>Verify</a></li>)}
        </ul>
      </section>

      <section className="wrap sec">
        <h2>Education</h2>
        <dl className="edu">
          {EDUCATION.map((e) => <div key={e.title}><dt>{e.title}</dt><dd>{e.detail}</dd></div>)}
        </dl>
      </section>
    </>
  );
}
