import Link from 'next/link';
import type { Metadata } from 'next';
import { getPosts, formatDate } from '@/lib/content';

export const metadata: Metadata = { title: 'Blog' };

export default function Blog() {
  return (
    <div className="wrap page">
      <h1>Blog</h1>
      <ul className="index">
        {getPosts().map((p) => (
          <li key={p.slug}>
            <h2><Link href={`/blog/${p.slug}/`}>{p.title}</Link></h2>
            <p>{p.excerpt}</p>
            <p className="mono">{formatDate(p.date)}<br />{p.minutes} minute read</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
