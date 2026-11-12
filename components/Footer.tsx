import Link from 'next/link';
import { PROFILE } from '@/content/site';

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <span>© {new Date().getFullYear()} {PROFILE.name} <span className="mono">· built with Next.js, deployed by GitHub Actions</span></span>
        <nav aria-label="Elsewhere">
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <Link href="/contact/">Contact</Link>
        </nav>
      </div>
    </footer>
  );
}
