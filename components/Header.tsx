'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PROFILE } from '@/content/site';
import { asset } from '@/lib/base';

const NAV: [string, string][] = [['/projects/', 'Projects'], ['/skills/', 'Skills'], ['/certifications/', 'Certifications'], ['/blog/', 'Blog'], ['/contact/', 'Contact']];

function isActive(path: string, href: string) {
  const p = path.endsWith('/') ? path : path + '/';
  return p.startsWith(href);
}

// The mark next to the name: a bird in flight, drawn as one brush stroke.
export const Mark = () => (
  <svg viewBox="1 6 30 18" aria-hidden="true">
    <path d="M2 16.4C4.4 12 8.2 10.8 11.4 12.4C13.4 13.4 14.8 15.4 15.8 17.8C17.4 13.2 20.6 9.4 25 8.4C27 8 28.8 8.4 30.4 9.6C28.6 9.4 26.6 9.8 24.8 10.8C21.2 12.8 18.6 16.4 17 20.8C16.6 22 15.2 22.1 14.7 21C13.6 18.2 12.2 15.8 10.2 14.6C7.8 13.2 4.6 14 2 16.4Z" fill="currentColor" />
  </svg>
);

// A crayon underline, like a quick pencil stroke under a word.
export const Scribble = ({ color = '#c9452b' }: { color?: string }) => (
  <svg viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">
    <path d="M2 6 C30 3 60 4 90 4.5 S112 5 118 3" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M6 8 C40 5 80 6 116 5" fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity=".6" />
  </svg>
);

export default function Header() {
  const path = usePathname() || '/';
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  const links = NAV.map(([href, label]) => (
    <Link key={href} href={href} aria-current={isActive(path, href) ? 'page' : undefined}>{label}</Link>
  ));
  return (
    <header className="hdr">
      <div className="wrap bar">
        <Link className="name" href="/"><Mark />{PROFILE.name}</Link>
        <nav className="nav" aria-label="Main">{links}</nav>
        <a className="cta-link" href={asset(PROFILE.resume)} download>Resume<Scribble /></a>
        <button className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-label="Open menu" aria-expanded={open} aria-controls="mnav">
          <svg className="i" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </div>
      {open ? <div className="wrap"><nav className="mnav" id="mnav" aria-label="Main">{links}<a href={asset(PROFILE.resume)} download>Resume</a></nav></div> : null}
    </header>
  );
}
