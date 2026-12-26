import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CopyCode from '@/components/CopyCode';
import { getPosts, formatDate } from '@/lib/content';
import { asset } from '@/lib/base';

export const dynamicParams = false;
export function generateStaticParams() { return getPosts().map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPosts().find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.excerpt } : {};
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPosts().find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <article className="wrap page">
      <h1>{p.title}</h1>
      <p className="mono">{formatDate(p.date)}, {p.minutes} minute read</p>
      {p.cover.image ? <img className="cover" src={asset(p.cover.image)} alt={p.cover.alt || p.title} /> : null}
      <div className="cols">
        <nav className="toc" aria-label="On this page">
          <h2>On this page</h2>
          <ul className="plain">{p.headings.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ul>
        </nav>
        <div>
          <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
          <p className="next"><Link href="/#blog">See all posts</Link></p>
        </div>
      </div>
      <CopyCode />
    </article>
  );
}
