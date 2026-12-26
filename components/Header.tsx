'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PROFILE } from '@/content/site';
import { asset } from '@/lib/base';

export default function Header() {
  const path = usePathname() || '/';
  const at = (href: string) => (path.startsWith(href) ? ('page' as const) : undefined);
  return (
    <header className="hdr">
      <div className="wrap">
        {/* The home page already shows the name in full size. */}
        {path === '/' ? null : <Link className="name" href="/">{PROFILE.name}</Link>}
        <nav aria-label="Main">
          <Link href="/projects/" aria-current={at('/projects')}>Projects</Link>
          <Link href="/#experience">Experience</Link>
          <Link href="/blog/" aria-current={at('/blog')}>Blog</Link>
          <a href={asset(PROFILE.resume)}>Resume</a>
        </nav>
      </div>
    </header>
  );
}
