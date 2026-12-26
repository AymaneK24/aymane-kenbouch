'use client';
// Makes the Copy buttons on code blocks work (the buttons come from lib/markdown.ts).
import { useEffect } from 'react';

export default function CopyCode() {
  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      const btn = (e.target as Element).closest<HTMLButtonElement>('.code .cp');
      const code = btn?.closest('.code')?.querySelector('code');
      if (!btn || !code) return;
      try {
        await navigator.clipboard.writeText(code.textContent || '');
        btn.textContent = 'Copied';
      } catch {
        window.getSelection()?.selectAllChildren(code);
        btn.textContent = 'Press Ctrl+C';
      }
      window.setTimeout(() => { btn.textContent = 'Copy'; }, 1800);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
