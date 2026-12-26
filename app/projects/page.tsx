import Link from 'next/link';
import type { Metadata } from 'next';
import { getProjects } from '@/lib/content';

export const metadata: Metadata = { title: 'Projects' };

export default function Projects() {
  return (
    <div className="wrap page">
      <h1>Projects</h1>
      <ul className="index">
        {getProjects().map((p) => (
          <li key={p.slug}>
            <h2><Link href={`/projects/${p.slug}/`}>{p.title}</Link></h2>
            <p>{p.summary}</p>
            <p className="mono">{p.name}<br />{p.year}<br /><span className={p.status.startsWith('Live') ? 'live' : undefined}>{p.status}</span></p>
          </li>
        ))}
      </ul>
    </div>
  );
}
