'use client';
// Every link marked data-resume opens this popup to choose a language. Without JavaScript it opens the English PDF.
import { useEffect, useRef } from 'react';
import { PROFILE } from '@/content/site';
import { asset } from '@/lib/base';

export default function ResumeDialog() {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !(e.target as Element).closest('a[data-resume]')) return;
      e.preventDefault();
      box.current?.showModal();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  const close = () => box.current?.close();
  return (
    <dialog ref={box} className="resume" aria-labelledby="resume-title" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <h2 id="resume-title">Choose a language</h2>
      <a href={asset(PROFILE.resume)} target="_blank" rel="noopener" onClick={close}>English<span>PDF</span></a>
      <a href={asset(PROFILE.resumeFr)} target="_blank" rel="noopener" hrefLang="fr" lang="fr" onClick={close}>Français<span>PDF</span></a>
      <button type="button" onClick={close}>Close</button>
    </dialog>
  );
}
