import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Cover from '@/components/Cover';
import Tool from '@/components/Tech';
import { getProjects } from '@/lib/content';

export const dynamicParams = false;
export function generateStaticParams() { return getProjects().map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProjects().find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary } : {};
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const all = getProjects();
  const i = all.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = all[i], prev = all[(i - 1 + all.length) % all.length], next = all[(i + 1) % all.length];
  return (
    <>
      <div className="proj-head">
        <div className="wrap narrow">
          <p className="crumbs"><Link href="/projects/">← All projects</Link></p>
          <div className="meta"><span className="cats">{p.categories.join(' · ')}</span><span>{p.year}</span></div>
          <h1>{p.title}</h1>
          <p className="lede">{p.summary}</p>
          <dl className="factbar">
            <div><dt>Role</dt><dd>{p.role}</dd></div>
            <div><dt>Result</dt><dd>{p.result || '—'}</dd></div>
            <div><dt>Area</dt><dd>{p.categories.join(', ') || '—'}</dd></div>
          </dl>
          {p.demo || p.live || p.repo ? (
            <div className="obs">
              {p.demo ? <Link className="ob accent" href={p.demo}>Open the live demo →</Link> : null}
              {p.live ? <a className="ob fill" href={p.live} target="_blank" rel="noopener noreferrer">Visit the site ↗</a> : null}
              {p.repo ? <a className="ob" href={p.repo} target="_blank" rel="noopener noreferrer">Source code ↗</a> : null}
            </div>
          ) : null}
        </div>
      </div>
      <figure className="big-img">
        <div className="frame"><Cover cover={p.cover} title={p.title} seedKey={p.slug} /></div>
        {p.cover?.image ? <figcaption>How it fits together</figcaption> : null}
      </figure>
      <div className="wrap narrow">
        {p.stack.length ? (
          <section aria-labelledby="built-with">
            <h2 className="h-sec" id="built-with">Built with</h2>
            <div className="stack">{p.stack.map((t) => <Tool key={t.name} name={t.name} does={t.does} />)}</div>
          </section>
        ) : null}
        <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
        {p.demo ? (
          <div className="demo-band" style={{ marginTop: 56 }}>
            <div><h3>See it working</h3><p>A guided walk through the console with sample data: from the first alert to the root cause.</p></div>
            <Link className="ob accent" href={p.demo}>Open the live demo →</Link>
          </div>
        ) : null}
        <nav className="pager" aria-label="More projects">
          <Link href={`/projects/${prev.slug}/`}><small>Previous</small>{prev.title}</Link>
          <Link className="nx" href={`/projects/${next.slug}/`}><small>Next</small>{next.title}</Link>
        </nav>
      </div>
    </>
  );
}
