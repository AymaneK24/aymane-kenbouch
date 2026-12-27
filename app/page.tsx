import Link from 'next/link';
import { PROFILE, RESULTS, LAYERS, ALSO, EXPERIENCE, CERTS, EDUCATION, LANGUAGES } from '@/content/site';
import { getProjects, getPosts, formatDate } from '@/lib/content';
import { asset } from '@/lib/base';
import Links from '@/components/Links';
import Stack from '@/components/Stack';

export default function Home() {
  const all = getProjects();
  const get = (slug: string) => {
    const p = all.find((x) => x.slug === slug);
    if (!p) throw new Error(`The home page shows a project that doesn't exist: ${slug}`);
    return p;
  };
  const rcc = get('root-cause-console'), aks = get('aks-hardening'), pipe = get('devsecops-pipeline');
  const sonar = get('sonar'), dast = get('dast'), tests = get('ai-tests'), skeptic = get('skeptic');
  const layers = LAYERS.map((l) => ({ ...l, links: l.see.map(get).map((p) => ({ href: `/projects/${p.slug}/`, label: p.title })) }));
  return (
    <>
      <div className="hero" id="top"><div className="wrap">
        <h1>{PROFILE.name}</h1>
        <p className="title">{PROFILE.role.replace(PROFILE.roleMark, '')}<span className="mark">{PROFILE.roleMark}</span></p>
        <p className="links">
          <a className="button" href={`mailto:${PROFILE.email}`}>Email me</a>
          <a className="button quiet" href={PROFILE.github}>View my GitHub</a>
          <a className="button quiet" href={asset(PROFILE.resume)} data-resume>Read my resume</a>
        </p>
      </div></div>

      <section className="wrap" aria-label="Results">
        <dl className="results">
          {RESULTS.map((r) => (
            <div key={r.figure}>
              <dt>{r.figure}</dt>
              <dd>{r.text} {r.link ? <Link href={r.link.href}>{r.link.label}</Link> : null}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap" id="stack">
        <div className="panel">
          <div className="panel-head">
            <h2 className="big">Core stack</h2>
            <p>Pick a layer to see the tools and the work behind it. {ALSO}</p>
          </div>
          <Stack layers={layers} />
        </div>
      </section>

      <section className="wrap" id="education">
        <h2 className="big">Education</h2>
        <div className="edu">
          {EDUCATION.map((e) => (
            <div key={e.school}>
              <h3>{e.href ? <a href={e.href}>{e.school}</a> : e.school}</h3>
              <p>{e.degree}<span className="mono">{e.dates}</span></p>
              {e.detail ? <p>{e.detail}</p> : null}
            </div>
          ))}
        </div>
      </section>

      <section className="band" id="projects"><div className="wrap">
        <h2 className="big">Projects</h2>

        <article className="split even">
          <div>
            <h3>{rcc.title}</h3>
            <p className="mono">{rcc.name}</p>
            <p>{rcc.summary}</p>
            <Links p={rcc} caseStudy />
          </div>
          <dl className="facts">
            <div><dt>Status</dt><dd className="live">Live</dd></div>
            <div><dt>License</dt><dd>Apache 2.0</dd></div>
            <div><dt>Tests</dt><dd>302, on SQLite and PostgreSQL</dd></div>
            <div><dt>Release</dt><dd>Blocked by any fixable high or critical finding</dd></div>
          </dl>
        </article>

        <article className="split even">
          <div>
            <h3>{tests.title}</h3>
            <p className="mono">{tests.name}</p>
            <p>A Python service that runs as a scheduled GitLab CI/CD pipeline. It reads user stories from Jira, writes the test cases with an LLM, and publishes them to Xray only when they pass its quality rules. Built at CEGEDIM, where it cut manual QA effort by 77%.</p>
            <Links p={tests} caseStudy />
          </div>
          <table>
            <caption>One pipeline run on a sample story</caption>
            <tbody>
              <tr><th scope="row">Before</th><td>Story not covered by any test</td></tr>
              <tr><th scope="row">Created</th><td>6 test cases, 4 steps each</td></tr>
              <tr><th scope="row">After</th><td>Story covered, tests ready to run</td></tr>
            </tbody>
          </table>
        </article>

        <article className="split">
          <div>
            <h3>{aks.title}</h3>
            <p className="mono">{aks.name}</p>
            <p>A React, Node.js and MongoDB application where the web and API containers run without root, only the API can reach the database, and HTTPS goes through the Gateway API instead of the retired Ingress NGINX.</p>
            <Links p={aks} caseStudy />
          </div>
          <div className="sample">
            <p>From the backend Deployment</p>
            <pre><code>{`securityContext:
  allowPrivilegeEscalation: false
  privileged: false
  readOnlyRootFilesystem: true
  capabilities:
    drop: ["ALL"]`}</code></pre>
          </div>
        </article>

        <article>
          <h3>{pipe.title}</h3>
            <p className="mono">{pipe.name}</p>
          <p>A Jenkins pipeline on AWS. It found 7 high-severity vulnerabilities in the base image that code analysis can’t see. It reports findings and doesn’t block the deployment yet; the case study says what I would change.</p>
          <ol className="stages" aria-label="Pipeline stages">
            {['SonarQube', 'Dependency-Check', 'Trivy, source', 'Docker build', 'Trivy, image', 'Deploy', 'Prometheus'].map((x) => <li key={x}>{x}</li>)}
          </ol>
          <Links p={pipe} caseStudy />
        </article>

        <article className="split even">
          <div>
            <h3>{sonar.title}</h3>
            <p className="mono">{sonar.name}</p>
            <p>Private networking, single sign-on and access by role, described in Terraform and Helm so it can be rebuilt. I priced every Azure resource it needs. The database is the main fixed cost.</p>
            <Links p={sonar} caseStudy />
          </div>
          <table>
            <caption>PostgreSQL Flexible Server, D2ds_v5, per year</caption>
            <tbody>
              <tr><th scope="row">Pay as you go</th><td>$1,559</td></tr>
              <tr><th scope="row">1-year reservation</th><td>$936</td></tr>
              <tr><th scope="row">3-year reservation</th><td>$624</td></tr>
            </tbody>
          </table>
        </article>

        <article className="split even">
          <div>
            <h3>{dast.title}</h3>
            <p className="mono">{dast.name}</p>
            <p>Scanners stop at the login page. This pipeline signs in to Entra ID as an application, then tests every endpoint in the OpenAPI file.</p>
            <Links p={dast} caseStudy />
          </div>
          <table>
            <caption>Scanning /api/dashboard</caption>
            <tbody>
              <tr><th scope="row">Without a token</th><td>Redirected to the login page</td></tr>
              <tr><th scope="row">With a token</th><td>Reached. 2 medium, 5 low and 4 informational issue types across the app</td></tr>
            </tbody>
          </table>
        </article>

        <article>
          <h3>{skeptic.title}</h3>
          <p className="mono">{skeptic.name}</p>
          <p>{skeptic.summary}</p>
          <Links p={skeptic} caseStudy />
        </article>
      </div></section>

      <section className="wrap" id="experience">
        <h2 className="big">Experience</h2>
        {EXPERIENCE.map((j) => (
          <article key={j.company} className="job">
            <div>
              <h3>{j.company}</h3>
              {j.roles.map((r) => <p key={r.title}>{r.title}<span className="mono">{r.dates}</span></p>)}
            </div>
            <ul>{j.points.map((x) => <li key={x}>{x}</li>)}</ul>
          </article>
        ))}
      </section>

      <section className="wrap" id="blog">
        <h2 className="big">Blog</h2>
        <ul className="index">
          {getPosts().map((p) => (
            <li key={p.slug}>
              <h3><Link href={`/blog/${p.slug}/`}>{p.title}</Link></h3>
              <p>{p.excerpt}</p>
              <p className="mono">{formatDate(p.date)}<br />{p.minutes} minute read</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap back">
        <div>
          <h2>Certifications and training</h2>
          <ul className="plain certs">
            {CERTS.map((c) => (
              <li key={c.name}>
                <span className="badge-img">{c.badge ? <img src={asset(c.badge)} alt={`${c.short} badge`} loading="lazy" /> : <span aria-hidden="true">{c.short}</span>}</span>
                <span>{c.issuer} {c.name}<br /><a href={c.verify}>Verify with {c.issuer === 'Microsoft' ? 'Microsoft' : 'Credly'}<span className="sr">: {c.issuer} {c.name}</span></a></span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Languages</h2>
          <ul className="plain">{LANGUAGES.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      </section>
    </>
  );
}
