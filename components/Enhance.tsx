'use client';
// Small page behaviours: Copy buttons on code blocks, copy-email button, and highlighting the
// current section in the "On this page" box while reading.
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

function toast(msg: string) {
  let t = document.querySelector<HTMLDivElement>('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false;
  window.clearTimeout((t as any)._h); (t as any)._h = window.setTimeout(() => { t!.hidden = true; }, 1800);
}
function copy(text: string, node: Element) {
  const select = () => { const r = document.createRange(); r.selectNodeContents(node); const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(r); toast('Press Ctrl+C to copy'); };
  try { navigator.clipboard.writeText(text).then(() => toast('Copied'), select); } catch { select(); }
}

export default function Enhance() {
  const path = usePathname();
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      const cp = target.closest('.code .cp');
      if (cp) { const code = cp.closest('.code')!.querySelector('code')!; copy(code.textContent || '', code); return; }
      const em = target.closest('[data-copy]');
      if (em) { const node = document.getElementById(em.getAttribute('data-copy')!); if (node) copy(node.textContent || '', node); }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.toc a[href^="#"]'));
    if (!links.length) return;
    const onScroll = () => {
      let cur: HTMLAnchorElement | null = null;
      for (const a of links) { const h = document.getElementById(a.getAttribute('href')!.slice(1)); if (h && h.getBoundingClientRect().top < 140) cur = a; }
      links.forEach((a) => a.classList.toggle('on', a === cur));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [path]);
  return null;
}
