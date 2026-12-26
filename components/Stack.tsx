'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Layer } from '@/content/site';

type Item = Layer & { links: { href: string; label: string }[] };

// The core stack as slabs, top layer first. Picking a slab or a name opens that layer.
const W = 170, H = 58, THICK = 15, STEP = 50, CX = 220, TOP = 66;

export default function Stack({ layers }: { layers: Item[] }) {
  const [open, setOpen] = useState(0);
  const slabs = layers.map((l, i) => ({ l, i, y: TOP + i * STEP })).reverse();
  return (
    <div className="stack">
      <svg viewBox={`0 0 440 ${TOP + (layers.length - 1) * STEP + H + THICK + 8}`} aria-hidden="true">
        {slabs.map(({ l, i, y }) => (
          <g key={l.name} className={i === open ? 'slab on' : 'slab'} onClick={() => setOpen(i)}>
            <path className="left" d={`M${CX - W} ${y}L${CX} ${y + H}v${THICK}L${CX - W} ${y + THICK}z`} />
            <path className="right" d={`M${CX + W} ${y}L${CX} ${y + H}v${THICK}L${CX + W} ${y + THICK}z`} />
            <path className="face" d={`M${CX} ${y - H}L${CX + W} ${y}L${CX} ${y + H}L${CX - W} ${y}z`} />
          </g>
        ))}
      </svg>
      <ul>
        {layers.map((l, i) => (
          <li key={l.name}>
            <button type="button" aria-expanded={i === open} aria-controls={`layer-${i}`} onClick={() => setOpen(i)}>{l.name}</button>
            <div id={`layer-${i}`} hidden={i !== open}>
              <p>{l.how}</p>
              <p className="tools">{l.tools}</p>
              <p className="links">{l.links.map((x) => <Link key={x.href} href={x.href}>{x.label}</Link>)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
