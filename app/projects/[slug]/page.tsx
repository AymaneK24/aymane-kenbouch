import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHead from '@/components/PageHead';
import Cover from '@/components/Cover';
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
      <PageHead title={p.title} lede={p.summary} crumbs={<><Link href="/projects/">Projects</Link> / {p.categories[0]}</>} />
      <div className="wrap">
        <div className="cols">
          <div>
            <div className="hero-img"><Cover cover={p.cover} title={p.title} seedKey={p.slug} /></div>
            <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
            <nav className="pager" aria-label="More projects">
              <Link href={`/projects/${prev.slug}/`}><small>Previous</small>{prev.title}</Link>
              <Link className="nx" href={`/projects/${next.slug}/`}><small>Next</small>{next.title}</Link>
            </nav>
          </div>
          <aside className="aside">
            <div className="box">
              <h4>Project details</h4>
              <dl className="facts2">
                <div><dt>Role</dt><dd>{p.role}</dd></div>
                {p.categories.length ? <div><dt>Area</dt><dd>{p.categories.join(', ')}</dd></div> : null}
                {p.result ? <div><dt>Result</dt><dd>{p.result}</dd></div> : null}
                {p.year ? <div><dt>Year</dt><dd>{p.year}</dd></div> : null}
                <div><dt>Technologies</dt><dd><div className="tags" style={{ marginTop: 6 }}>{p.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div></dd></div>
              </dl>
            </div>
            {p.live || p.repo ? (
              <div className="box">
                <h4>Links</h4>
                <div className="obs">
                  {p.live ? <a className="ob fill" href={p.live} target="_blank" rel="noopener noreferrer">Visit the site ↗</a> : null}
                  {p.repo ? <a className="ob" href={p.repo} target="_blank" rel="noopener noreferrer">Source code ↗</a> : null}
                </div>
              </div>
            ) : null}
            <div className="box">
              <h4>Other projects</h4>
              <ul>{all.filter((x) => x.slug !== p.slug).slice(0, 5).map((x) => <li key={x.slug}><Link href={`/projects/${x.slug}/`}>{x.title}</Link></li>)}</ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
