import type { Project } from '@/lib/content';
import Link from 'next/link';

// The links for one project, with labels that say where each one goes.
export default function Links({ p, caseStudy }: { p: Project; caseStudy?: boolean }) {
  const host = p.live.replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (!caseStudy && !p.live && !p.demo && !p.repo) return null;
  return (
    <p className="links">
      {caseStudy ? <Link href={`/projects/${p.slug}/`}>Read the case study</Link> : null}
      {p.live ? <a href={p.live}>Open {host}</a> : null}
      {p.demo && !caseStudy ? <a href={p.demo}>Try the demo</a> : null}
      {p.repo ? <a href={p.repo}>View source on GitHub</a> : null}
    </p>
  );
}
