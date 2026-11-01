import Link from 'next/link';
import type { Metadata } from 'next';
import PageHead from '@/components/PageHead';
import Cover from '@/components/Cover';
import { getPosts, formatDate } from '@/lib/content';
import { PROFILE } from '@/content/site';
import { asset } from '@/lib/base';

export const metadata: Metadata = { title: 'Blog' };

export default function Blog() {
  const posts = getPosts();
  const cats: Record<string, number> = {};
  const tags = new Set<string>();
  posts.forEach((p) => { cats[p.category] = (cats[p.category] || 0) + 1; p.tags.forEach((t) => tags.add(t)); });
  return (
    <>
      <PageHead title="Blog" lede="Practical write-ups on DevOps, DevSecOps, Kubernetes and cloud security, from real work." />
      <div className="wrap">
        <div className="cols">
          <div className="entries">
            {posts.length === 0 && <p>The first posts are on their way.</p>}
            {posts.map((p) => (
              <article key={p.slug} className="entry">
                <span className="cats">{p.category}</span>
                <h2><Link href={`/blog/${p.slug}/`}>{p.title}</Link></h2>
                <span className="date">{formatDate(p.date)} · {p.minutes} min read</span>
                <Link className="cover" href={`/blog/${p.slug}/`} aria-label={p.title}><Cover cover={p.cover} title={p.title} seedKey={p.slug} /></Link>
                <p>{p.excerpt}</p>
                <Link className="read" href={`/blog/${p.slug}/`}>Read more →</Link>
                <div className="taglist">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
              </article>
            ))}
            {!posts.length ? <p>No articles yet.</p> : null}
          </div>
          <aside className="aside">
            <div className="box me">
              <img src={asset(PROFILE.avatar)} alt="" />
              <b>{PROFILE.name}</b>
              <p>{PROFILE.role}, graduated from EMI. I write about DevOps security, Kubernetes and the cloud.</p>
              <Link className="ob" href="/contact/">Contact me</Link>
            </div>
            <div className="box"><h4>Categories</h4><ul>{Object.keys(cats).map((c) => <li key={c} className="row"><span>{c}</span><span>{cats[c]}</span></li>)}</ul></div>
            <div className="box"><h4>Tags</h4><div className="taglist">{Array.from(tags).map((t) => <span key={t}>{t}</span>)}</div></div>
          </aside>
        </div>
      </div>
    </>
  );
}
