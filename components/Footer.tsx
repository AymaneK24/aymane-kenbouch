import Link from 'next/link';
import { PROFILE } from '@/content/site';

// A small, classic footer: copyright on the left, links on the right.
export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <span>© {new Date().getFullYear()} {PROFILE.name}</span>
        <nav aria-label="Elsewhere">
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <Link href="/contact/">Contact</Link>
        </nav>
      </div>
    </footer>
  );
}
