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
      <PageHead title="Projects" lede="Pipelines, platforms and tools I’ve built. Open a project to see the problem, what I did and the result." />
      <div className="wrap">
        <div className="cards">
          {projects.map((p) => (
            <Link key={p.slug} className="pc" href={`/projects/${p.slug}/`}>
              <div className="img"><Cover cover={p.cover} title={p.title} seedKey={p.slug} /></div>
              <div className="body">
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                <div className="tags">{p.tags.slice(0, 3).map((t) => <span key={t} className="tag">{t}</span>)}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
