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

// The little crayon mark next to the name: a rising line with a red dot.
export const Mark = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <path d="M4 25 C8 22 10 19 13 20 S18 23 20 18 S24 9 26 7" fill="none" stroke="#1c2420" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M5 26 C9 23 11 20 14 21" fill="none" stroke="#1c2420" strokeWidth="1.2" strokeLinecap="round" opacity=".5" />
    <circle cx="26.5" cy="6.5" r="3.6" fill="#e0503a" />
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
