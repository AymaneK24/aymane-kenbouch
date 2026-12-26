'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PROFILE } from '@/content/site';
import { asset } from '@/lib/base';

const SECTIONS = [['projects', 'Projects'], ['experience', 'Experience'], ['blog', 'Blog']] as const;

// Stays at the top of every page. The section links scroll down the home page.
export default function Header() {
  const path = usePathname() || '/';
  const home = path === '/';
  const [current, setCurrent] = useState('');
  const [pastName, setPastName] = useState(false);

  useEffect(() => {
    if (!home) return;
    const update = () => {
      let now = '';
      for (const [id] of SECTIONS) {
        const box = document.getElementById(id)?.getBoundingClientRect();
        if (box && box.top < 160 && box.bottom > 160) now = id;
      }
      setCurrent(now);
      setPastName((document.querySelector('.hero h1')?.getBoundingClientRect().bottom ?? 0) < 60);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [home]);

  const [first, ...rest] = PROFILE.name.split(' ');
  const active = home ? current : SECTIONS.find(([id]) => path.startsWith(`/${id}/`))?.[0];
  return (
    <header className="hdr">
      <div className="wrap">
        {/* Hidden while the home page shows the name in full size. */}
        <Link className="name" href={home ? '/#top' : '/'} data-hidden={home && !pastName ? '' : undefined}>{first}<span> {rest.join(' ')}</span></Link>
        <nav aria-label="Main">
          {SECTIONS.map(([id, label]) => <Link key={id} href={`/#${id}`} aria-current={active === id ? 'true' : undefined}>{label}</Link>)}
          <a href={asset(PROFILE.resume)} data-resume>Resume</a>
        </nav>
      </div>
    </header>
  );
}
