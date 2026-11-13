import Link from 'next/link';
import type { Metadata } from 'next';
import PageHead from '@/components/PageHead';
import Cover from '@/components/Cover';
import { getProjects } from '@/lib/content';

export const metadata: Metadata = { title: 'Projects' };

export default function Projects() {
  const projects = getProjects();
  return (
    <>
      <PageHead title="Projects" lede="Pipelines, platforms and tools I’ve built. Each one covers the problem, the solution, the tools I chose and the result." />
      <div className="wrap">
        <div className="items">
          {projects.map((p) => (
            <article key={p.slug} className="item">
              <div>
                <div className="meta"><span className="cats">{p.categories.join(' · ')}</span><span>{p.year}</span>{p.isNew ? <span className="new">New</span> : null}</div>
                <h3><Link href={`/projects/${p.slug}/`}>{p.title}</Link></h3>
                <p>{p.summary}</p>
                <p className="tools">{p.tags.slice(0, 6).join(' · ')}</p>
              </div>
              <Link className="frame" href={`/projects/${p.slug}/`} aria-label={p.title} tabIndex={-1}><Cover cover={p.cover} title={p.title} seedKey={p.slug} /></Link>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
