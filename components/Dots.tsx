'use client';
// The column of dots on the right of the home page: one per chapter, filled for the one on screen.
import { useEffect, useState } from 'react';

export default function Dots({ ids }: { ids: string[] }) {
  const [on, setOn] = useState(ids[0]);
  useEffect(() => {
    const onScroll = () => {
      let cur = ids[0];
      for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < window.innerHeight * 0.5) cur = id; }
      setOn(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [ids]);
  return <nav className="dots" aria-label="Sections">{ids.map((id) => <a key={id} href={`#${id}`} className={id === on ? 'on' : undefined} aria-label={id} />)}</nav>;
}
