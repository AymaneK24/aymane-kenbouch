import Link from 'next/link';
import { PROFILE } from '@/content/site';
import { asset } from '@/lib/base';

export default function Header() {
  return (
    <header className="hdr">
      <div className="wrap">
        <Link className="name" href="/">{PROFILE.name}</Link>
        <nav aria-label="Main">
          <Link href="/#experience">Experience</Link>
          <Link href="/projects/">Projects</Link>
          <Link href="/blog/">Blog</Link>
          <a href={asset(PROFILE.resume)}>Resume</a>
        </nav>
      </div>
    </header>
  );
}
