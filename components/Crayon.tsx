'use client';
// Hand-drawn crayon illustrations, drawn with rough.js so every line wobbles a little like a pencil.
// Each scene is a small system sketch: boxes, arrows and marks in a few crayon colours.
import { useEffect, useRef } from 'react';
import rough from 'roughjs';

export type Scene = 'hero' | 'build' | 'secure' | 'run' | 'automate' | 'cta';

const C = { blue: '#2f6fe4', yellow: '#f2b928', green: '#3a9d57', red: '#e0503a', orange: '#e2742c', ink: '#2a2a2a' };
const NS = 'http://www.w3.org/2000/svg';
const SIZE: Record<Scene, [number, number]> = { hero: [900, 340], build: [600, 420], secure: [600, 420], run: [600, 420], automate: [600, 420], cta: [420, 220] };

function draw(svg: SVGSVGElement, scene: Scene) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  const defs = document.createElementNS(NS, 'defs');
  defs.innerHTML = '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>';
  svg.appendChild(defs);
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('filter', 'url(#grain)');
  svg.appendChild(g);
  const rc = rough.svg(svg);
  let seed = 7;
  const o = (stroke: string, extra: Record<string, unknown> = {}) => ({ stroke, strokeWidth: 2.6, roughness: 1.5, bowing: 1.4, seed: seed++, ...extra });
  const add = (n: SVGGElement) => g.appendChild(n);
  const box = (x: number, y: number, w: number, h: number, c: string, fill = false) => {
    add(rc.rectangle(x, y, w, h, o(c, fill ? { fill: c, fillStyle: 'hachure', hachureGap: 9, fillWeight: 1.1, hachureAngle: -38 } : {})));
    add(rc.rectangle(x + 2, y - 1, w - 3, h + 1, o(c, { strokeWidth: 1.2, roughness: 2 })));
  };
  const line = (pts: [number, number][], c: string, w = 2.4) => add(rc.curve(pts, o(c, { strokeWidth: w })));
  const dash = (pts: [number, number][], c: string) => add(rc.curve(pts, o(c, { strokeLineDash: [10, 9], strokeWidth: 2.2 })));
  const arrow = (x1: number, y1: number, x2: number, y2: number, c: string) => {
    add(rc.line(x1, y1, x2, y2, o(c)));
    const a = Math.atan2(y2 - y1, x2 - x1);
    for (const d of [0.5, -0.5]) add(rc.line(x2, y2, x2 - 14 * Math.cos(a + d), y2 - 14 * Math.sin(a + d), o(c)));
  };
  const circle = (x: number, y: number, d: number, c: string, fill = false) => add(rc.circle(x, y, d, o(c, fill ? { fill: c, fillStyle: 'cross-hatch', hachureGap: 5 } : {})));
  const check = (x: number, y: number, c: string) => line([[x, y], [x + 10, y + 12], [x + 30, y - 16]], c, 3.4);
  const spark = (x: number, y: number, c: string) => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.45; add(rc.line(x + 18 * Math.cos(a), y + 18 * Math.sin(a), x + 32 * Math.cos(a), y + 32 * Math.sin(a), o(c, { strokeWidth: 2.2 }))); } };

  if (scene === 'hero') {
    box(40, 140, 130, 76, C.blue);
    arrow(182, 178, 250, 178, C.ink);
    box(262, 130, 150, 96, C.yellow);
    check(316, 182, C.green);
    line([[420, 178], [470, 150], [520, 120]], C.ink);
    add(rc.rectangle(530, 50, 220, 170, o(C.orange, { strokeLineDash: [12, 10] })));
    box(552, 82, 52, 42, C.green); box(620, 82, 52, 42, C.green); box(688, 82, 44, 42, C.red, true);
    line([[560, 190], [600, 176], [632, 186], [668, 150], [700, 158], [728, 120]], C.blue, 2.6);
    circle(728, 120, 14, C.red, true);
    dash([[710, 230], [690, 270], [620, 290], [560, 286]], C.red);
    box(410, 262, 140, 56, C.red);
    spark(800, 70, C.yellow);
    line([[778, 250], [812, 230], [846, 252], [880, 232]], C.green);
  } else if (scene === 'build') {
    box(40, 170, 120, 80, C.blue);
    arrow(170, 210, 230, 210, C.ink);
    box(240, 170, 120, 80, C.yellow);
    arrow(370, 210, 430, 210, C.ink);
    box(440, 170, 120, 80, C.green);
    check(480, 214, C.green);
    dash([[100, 150], [150, 80], [300, 60], [480, 90], [500, 160]], C.red);
    spark(300, 330, C.orange);
  } else if (scene === 'secure') {
    add(rc.path('M300 60 L430 110 L420 250 Q400 330 300 372 Q200 330 180 250 L170 110 Z', o(C.blue, { fill: C.blue, fillStyle: 'hachure', hachureGap: 12, fillWeight: 0.9 })));
    add(rc.path('M300 74 L418 118 L408 248 Q390 318 300 356', o(C.blue, { strokeWidth: 1.3, roughness: 2.2 })));
    check(262, 214, C.green);
    box(470, 250, 90, 70, C.yellow);
    circle(515, 240, 46, C.ink);
    box(40, 120, 90, 60, C.red);
    line([[60, 140], [110, 160]], C.red); line([[110, 140], [60, 160]], C.red);
  } else if (scene === 'run') {
    add(rc.rectangle(50, 60, 500, 300, o(C.orange, { strokeLineDash: [14, 11] })));
    box(90, 100, 110, 70, C.green); box(245, 100, 110, 70, C.green); box(400, 100, 110, 70, C.blue);
    line([[90, 300], [160, 280], [220, 296], [300, 250], [380, 266], [450, 220], [510, 236]], C.blue, 2.8);
    add(rc.line(80, 220, 530, 220, o(C.red, { strokeLineDash: [8, 9], strokeWidth: 1.8 })));
    circle(145, 135, 16, C.green, true);
  } else if (scene === 'automate') {
    add(rc.path('M60 80 H330 Q350 80 350 100 V190 Q350 210 330 210 H140 L100 250 L106 210 H80 Q60 210 60 190 Z', o(C.blue)));
    line([[90, 120], [300, 120]], C.ink, 2); line([[90, 150], [260, 150]], C.ink, 2); line([[90, 180], [220, 180]], C.ink, 2);
    circle(450, 170, 110, C.yellow);
    add(rc.line(490, 210, 540, 262, o(C.yellow, { strokeWidth: 4 })));
    line([[120, 360], [200, 352], [260, 362], [320, 330], [360, 340], [420, 270]], C.green, 2.8);
    circle(420, 270, 18, C.red, true);
    spark(540, 80, C.orange);
  } else if (scene === 'cta') {
    box(30, 70, 110, 70, C.blue);
    arrow(150, 105, 270, 105, C.ink);
    box(280, 70, 110, 70, C.green);
    check(318, 110, C.green);
    spark(210, 60, C.yellow);
  }
}

export default function Crayon({ scene, label = '' }: { scene: Scene; label?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => { if (ref.current) draw(ref.current, scene); }, [scene]);
  const [w, h] = SIZE[scene];
  return <svg ref={ref} className={`crayon crayon-${scene}`} viewBox={`0 0 ${w} ${h}`} role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} />;
}
