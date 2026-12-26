import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CopyCode from '@/components/CopyCode';
import Diagram from '@/components/Diagram';
import Links from '@/components/Links';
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
      <p className="product">{p.name}</p>
      <p className="lede">{p.summary}</p>
      <dl className="facts strip">
        <div><dt>Status</dt><dd className={p.status.startsWith('Live') ? 'live' : undefined}>{p.status}</dd></div>
        <div><dt>Role</dt><dd>{p.role}</dd></div>
        <div><dt>Year</dt><dd>{p.year}</dd></div>
      </dl>
      <Links p={p} />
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
          <p className="next links"><Link href={`/projects/${next.slug}/`}>Read the next case study: {next.title}</Link><Link href="/#projects">See all projects</Link></p>
        </div>
      </div>
      <CopyCode />
    </article>
  );
}
