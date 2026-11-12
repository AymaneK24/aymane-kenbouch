import Link from 'next/link';
import type { Metadata } from 'next';
import PageHead from '@/components/PageHead';
import Cover from '@/components/Cover';
import Tech from '@/components/Tech';
import { getProjects } from '@/lib/content';

export const metadata: Metadata = { title: 'Projects' };

export default function Projects() {
  const projects = getProjects();
  return (
    <>
      <PageHead crumbs={<>Index / {String(projects.length).padStart(2, '0')} projects</>} title="Projects" lede="Pipelines, platforms and tools I’ve built. Each one covers the problem, the solution, the technology choices and the result." />
      <div className="wrap">
        <div className="cards">
          {projects.map((p, i) => (
            <Link key={p.slug} className="pc" href={`/projects/${p.slug}/`}>
              <div className="img"><Cover cover={p.cover} title={p.title} seedKey={p.slug} /></div>
              <div className="body">
                <span className="num"><span>{String(i + 1).padStart(2, '0')} · {p.year}</span>{p.isNew ? <span className="new">● new</span> : <span>{p.categories[0]}</span>}</span>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                <div className="tags">{p.tags.slice(0, 3).map((t) => <Tech key={t} name={t} size="sm" />)}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
