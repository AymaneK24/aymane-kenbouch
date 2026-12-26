import Link from 'next/link';
import type { Metadata } from 'next';
import { getPosts, formatDate } from '@/lib/content';

export const metadata: Metadata = { title: 'Blog' };

export default function Blog() {
  return (
    <div className="wrap page">
      <h1>Blog</h1>
      <p className="lede">Notes from things I set up, including what went wrong.</p>
      <ul className="plist">
        {getPosts().map((p) => (
          <li key={p.slug}>
            <h3><Link href={`/blog/${p.slug}/`}>{p.title}</Link></h3>
            <p>{p.excerpt}</p>
            <p className="muted">{formatDate(p.date)}, {p.minutes} minute read</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
