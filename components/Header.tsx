'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PROFILE } from '@/content/site';
import { asset } from '@/lib/base';

const NAV: [string, string][] = [['/', 'Home'], ['/projects/', 'Projects'], ['/skills/', 'Skills'], ['/certifications/', 'Certifications'], ['/blog/', 'Blog'], ['/contact/', 'Contact']];

function isActive(path: string, href: string) {
  const p = path.endsWith('/') ? path : path + '/';
  return href === '/' ? p === '/' : p.startsWith(href);
}

export default function Header() {
  const path = usePathname() || '/';
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  const toggleTheme = () => {
    const root = document.documentElement;
    const cur = root.getAttribute('data-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch {}
  };
  const links = NAV.map(([href, label]) => (
    <Link key={href} href={href} aria-current={isActive(path, href) ? 'page' : undefined}>{label}</Link>
  ));
  return (
    <header className="hdr">
      <div className="wrap bar">
        <Link className="name" href="/"><span className="mk" aria-hidden="true" />Aymane Kenbouch</Link>
        <nav className="nav" aria-label="Main">{links}</nav>
        <a className="ob fill sm hide-sm" href={asset(PROFILE.resume)} download>Resume</a>
        <button className="icon-btn" onClick={toggleTheme} aria-label="Switch between light and dark theme">
          <svg className="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></svg>
        </button>
        <button className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-label="Open menu" aria-expanded={open} aria-controls="mnav">
          <svg className="i" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </div>
      {open ? <div className="wrap"><nav className="mnav" id="mnav" aria-label="Main">{links}</nav></div> : null}
    </header>
  );
}
