import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CopyCode from '@/components/CopyCode';
import Diagram from '@/components/Diagram';
import { getProjects } from '@/lib/content';
import { asset } from '@/lib/base';
import { DIAGRAMS } from '@/lib/diagrams';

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
  const p = all[i], next = all[(i + 1) % all.length];
  return (
    <article className="wrap page">
      <h1>{p.title}</h1>
      <p className="lede">{p.summary}</p>
      <p className="muted">{p.role}, {p.year}</p>
      {p.demo || p.live || p.repo ? (
        <p className="actions">
          {p.demo ? <Link className="button" href={p.demo}>Open the demo</Link> : null}
          {p.live ? <a className="button" href={p.live}>Visit the site</a> : null}
          {p.repo ? <a href={p.repo}>Source code on GitHub</a> : null}
        </p>
      ) : null}
      {DIAGRAMS[p.slug] ? <Diagram spec={DIAGRAMS[p.slug]} label={p.cover.alt || p.title} />
        : p.cover.image ? <img className="cover" src={asset(p.cover.image)} alt={p.cover.alt || p.title} /> : null}
      <div className="cols">
        <nav className="toc" aria-label="On this page">
          <h2>On this page</h2>
          <ul className="plain">
            {p.headings.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}
            <li><a href="#built-with">Built with</a></li>
          </ul>
        </nav>
        <div>
          <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
          <section className="prose">
            <h2 id="built-with">Built with</h2>
            <table>
              <tbody>{p.stack.map((t) => <tr key={t.name}><th scope="row">{t.name}</th><td>{t.does}</td></tr>)}</tbody>
            </table>
          </section>
          <p className="next">Next project: <Link href={`/projects/${next.slug}/`}>{next.title}</Link></p>
        </div>
      </div>
      <CopyCode />
    </article>
  );
}
