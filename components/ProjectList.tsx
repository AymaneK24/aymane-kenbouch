import Link from 'next/link';
import type { Project } from '@/lib/content';

export default function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ul className="plist">
      {projects.map((p) => (
        <li key={p.slug}>
          <h3><Link href={`/projects/${p.slug}/`}>{p.title}</Link></h3>
          <p>{p.summary}</p>
          <p className="muted">{p.year}. {p.tags.slice(0, 6).join(', ')}.</p>
        </li>
      ))}
    </ul>
  );
}
