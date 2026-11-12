'use client';
// Clean architecture-style diagram on dotted paper, drawn with rough.js from a small description in a Markdown file's front matter.
// Canvas is 800 x 450. Two ways to describe a picture:
//
//   1. Quick: a row of boxes, laid out for you.
//      sketch:
//        flow: ["Pipeline | Azure DevOps", "*Entra ID | federated credential", "Azure"]   # "*" = highlighted
//        labels: ["OIDC token", "access"]                                                 # text on the arrows
//        notes:
//          - { text: "a fresh token for every run", to: 2 }                               # points at box 2 (counting from 1)
//
//   2. Full control: place every box yourself.
//      sketch:
//        boxes:   - { id: p, x: 40, y: 170, w: 180, h: 90, title: Pipeline, sub: Azure DevOps, style: highlight | crossed | frame }
//        arrows:  - { from: p, to: e, label: OIDC token, dashed: true }
//        texts:   - { x: 70, y: 220, text: "- upgrades", tone: muted | accent }
//        notes:   - { x: 250, y: 70, text: "handwritten note", to: [262, 182] }   # or to: <box id>
import { useEffect, useRef } from 'react';
import rough from 'roughjs';

export type SketchBox = { id: string; x: number; y: number; w: number; h: number; title: string; sub?: string; style?: 'highlight' | 'crossed' | 'frame' };
export type SketchSpec = {
  flow?: string[]; labels?: string[];
  boxes?: SketchBox[];
  arrows?: { from: string; to: string; label?: string; dashed?: boolean }[];
  texts?: { x: number; y: number; text: string; tone?: 'muted' | 'accent' }[];
  notes?: { x?: number; y?: number; text: string; to: [number, number] | string | number }[];
};

const NS = 'http://www.w3.org/2000/svg';

function expandFlow(spec: SketchSpec): SketchSpec {
  if (!spec.flow || !spec.flow.length) return spec;
  const n = spec.flow.length, gap = n > 4 ? 30 : 90, w = Math.min(200, (760 - gap * (n - 1)) / n), h = 86;
  const x0 = (800 - (w * n + gap * (n - 1))) / 2, y = 182;
  const boxes: SketchBox[] = spec.flow.map((item, i) => {
    const hl = item.startsWith('*');
    const [title, sub] = item.replace(/^\*/, '').split('|').map((s) => s.trim());
    return { id: 'b' + (i + 1), x: x0 + i * (w + gap), y, w, h, title, sub, style: hl ? 'highlight' : undefined };
  });
  const arrows = boxes.slice(1).map((b, i) => ({ from: boxes[i].id, to: b.id, label: spec.labels?.[i] }));
  const notes = (spec.notes || []).map((note, i) => {
    let to = note.to;
    if (typeof to === 'number') to = 'b' + to;
    const above = i % 2 === 0;
    const target = typeof to === 'string' ? boxes.find((b) => b.id === to) : undefined;
    const tx = target ? target.x + target.w / 2 : 400;
    return { x: note.x ?? Math.max(20, Math.min(560, tx - 120)), y: note.y ?? (above ? 80 : 400), text: note.text, to: to as any };
  });
  return { boxes: [...boxes, ...(spec.boxes || [])], arrows: [...arrows, ...(spec.arrows || [])], texts: spec.texts, notes };
}

function draw(svg: SVGSVGElement, raw: SketchSpec, seedKey: string) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  const spec = expandFlow(raw);
  let seed = 1;
  for (const c of seedKey) seed = (seed * 31 + c.charCodeAt(0)) % 2147483;
  const rc = rough.svg(svg);
  const el = (tag: string, attrs: Record<string, string | number>, parent: Element = svg) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, String(attrs[k]));
    parent.appendChild(e);
    return e;
  };
  const text = (x: number, y: number, s: string, size: number, cls: string, anchor = 'start') => {
    const t = el('text', { x, y, 'font-size': size, class: cls, 'text-anchor': anchor });
    t.textContent = s;
  };
  const opts = (extra: Record<string, unknown> = {}) => ({ roughness: 0, bowing: 0, stroke: 'currentColor', strokeWidth: 1.6, seed: seed++, ...extra });

  el('rect', { width: 800, height: 450, class: 'paper' });
  const grid = el('g', { class: 'grid' });
  for (let x = 10; x < 800; x += 20) for (let y = 10; y < 450; y += 20) el('circle', { cx: x, cy: y, r: 1.1 }, grid);
  const gAcc = el('g', { class: 'acc' }), gInk = el('g', { class: 'ink' }), gNote = el('g', { class: 'note' });

  const line = (g: Element, x1: number, y1: number, x2: number, y2: number, o = {}) => g.appendChild(rc.line(x1, y1, x2, y2, opts(o)));
  const head = (g: Element, x1: number, y1: number, x2: number, y2: number) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 13;
    for (const d of [0.45, -0.45]) line(g, x2, y2, x2 - L * Math.cos(a + d), y2 - L * Math.sin(a + d), { roughness: 0 });
  };
  const boxes: Record<string, SketchBox> = {};
  for (const b of spec.boxes || []) {
    boxes[b.id] = b;
    if (b.style === 'frame') { gInk.appendChild(rc.rectangle(b.x, b.y, b.w, b.h, opts({ strokeLineDash: [10, 8], strokeWidth: 1.6 }))); text(b.x + 16, b.y + 30, b.title, 16, 'h-ink'); continue; }
    el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 8, class: 'boxfill' }, gInk);
    if (b.style === 'highlight') gAcc.appendChild(rc.rectangle(b.x, b.y, b.w, b.h, opts({ fill: 'currentColor', fillStyle: 'hachure', hachureGap: 7, fillWeight: 0.5, strokeWidth: 1.8 })));
    else gInk.appendChild(rc.rectangle(b.x, b.y, b.w, b.h, opts(b.style === 'crossed' ? { strokeLineDash: [8, 7] } : {})));
    text(b.x + b.w / 2, b.y + b.h / 2 + (b.sub ? -2 : 9), b.title, b.h < 60 ? 16 : 19, b.style === 'crossed' ? 'h-muted' : 'h-ink', 'middle');
    if (b.sub) text(b.x + b.w / 2, b.y + b.h / 2 + 22, b.sub, 14, 'h-muted', 'middle');
    if (b.style === 'crossed') line(gNote, b.x + 6, b.y + b.h - 6, b.x + b.w - 6, b.y + 6, { strokeWidth: 2.4 });
  }
  const anchor = (b: SketchBox, tx: number, ty: number) => {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, dx = tx - cx, dy = ty - cy;
    const s = Math.min(dx === 0 ? Infinity : (b.w / 2 + 6) / Math.abs(dx), dy === 0 ? Infinity : (b.h / 2 + 6) / Math.abs(dy));
    return [cx + dx * s, cy + dy * s];
  };
  for (const a of spec.arrows || []) {
    const A = boxes[a.from], B = boxes[a.to];
    if (!A || !B) continue;
    const p1 = anchor(A, B.x + B.w / 2, B.y + B.h / 2), p2 = anchor(B, A.x + A.w / 2, A.y + A.h / 2);
    line(gInk, p1[0], p1[1], p2[0], p2[1], a.dashed ? { strokeLineDash: [9, 8] } : { strokeLineDash: [2, 6] });
    head(gInk, p1[0], p1[1], p2[0], p2[1]);
    if (a.label) text((p1[0] + p2[0]) / 2, Math.min(p1[1], p2[1]) - 12, a.label, 14, 'h-acc', 'middle');
  }
  for (const t of spec.texts || []) text(t.x, t.y, t.text, 17, t.tone === 'muted' ? 'h-muted' : t.tone === 'accent' ? 'h-acc' : 'h-ink');
  for (const n of spec.notes || []) {
    let tx: number, ty: number;
    const x = n.x ?? 40, y = n.y ?? 80;
    if (Array.isArray(n.to)) [tx, ty] = n.to;
    else { const b = boxes[String(n.to)]; if (!b) continue; tx = b.x + b.w / 2; ty = y < b.y ? b.y - 4 : b.y + b.h + 4; }
    text(x, y, n.text, 17, 'h-acc');
    const tw = n.text.length * 9.5, sx = Math.max(x, Math.min(x + tw, tx)), sy = ty < y ? y - 26 : y + 10;
    const mx = (sx + tx) / 2 + (tx > sx ? -30 : 30), my = (sy + ty) / 2;
    gNote.appendChild(rc.curve([[sx, sy], [mx, my], [tx, ty]], opts({ roughness: 0, strokeWidth: 1.4 })));
    head(gNote, mx, my, tx, ty);
  }
}

export default function Sketch({ spec, label, seedKey }: { spec: SketchSpec; label: string; seedKey: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const svg = ref.current;
    const run = () => draw(svg, spec, seedKey);
    // Draw once the handwriting font is ready so labels measure correctly.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
  }, [spec, seedKey]);
  return <svg ref={ref} className="sketch" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid meet" role="img" aria-label={label} />;
}
