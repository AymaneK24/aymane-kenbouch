import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Cover from '@/components/Cover';
import { getPosts, formatDate } from '@/lib/content';
import { PROFILE } from '@/content/site';
import { asset } from '@/lib/base';

export const dynamicParams = false;
export function generateStaticParams() {
  const slugs = getPosts().map((p) => ({ slug: p.slug }));
  // A static export needs at least one page here. With no posts, build a placeholder that shows the 404 page.
  return slugs.length ? slugs : [{ slug: 'coming-soon' }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPosts().find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.excerpt } : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const posts = getPosts();
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();
  const more = posts.filter((x) => x.slug !== p.slug).slice(0, 4);
  return (
    <>
      <div className="wrap post-head"><p className="crumbs"><Link href="/blog/">Blog</Link> / {p.category}</p></div>
      <div className="wrap">
        <div className="cols">
          <div>
            <div className="article-cover"><Cover cover={p.cover} title={p.title} seedKey={p.slug} /></div>
            <h1 className="post-title">{p.title}</h1>
            <div className="post-meta">
              <img src={asset(PROFILE.avatar)} alt="" /><b>{PROFILE.name}</b>
              <span>{formatDate(p.date)}</span><span>{p.minutes} min read</span><span className="cats">{p.category}</span>
            </div>
            <article className="prose article">
              <div dangerouslySetInnerHTML={{ __html: p.html }} />
              <div className="taglist">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
            </article>
            <div className="author">
              <img src={asset(PROFILE.avatar)} alt="" />
              <p><b>{PROFILE.name}</b><br />{PROFILE.role}, graduated from EMI with a {PROFILE.degree}. <Link href="/contact/">Get in touch</Link>.</p>
            </div>
          </div>
          <aside className="aside">
            {p.headings.length ? (
              <div className="box toc"><h4>On this page</h4><ul>{p.headings.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ul></div>
            ) : null}
            {more.length ? (
              <div className="box"><h4>More articles</h4><ul>{more.map((x) => <li key={x.slug}><Link href={`/blog/${x.slug}/`}>{x.title}</Link></li>)}</ul></div>
            ) : null}
          </aside>
        </div>
      </div>
    </>
  );
}
