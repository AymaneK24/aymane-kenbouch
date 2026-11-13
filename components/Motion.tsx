'use client';
import { useEffect, useRef } from 'react';
import { mount } from '@/lib/motion';

const LABELS = [
  'Forty-seven alerts drift, then converge into one red dot labelled root cause',
  'A commit moves through commit, build, test, scan and deploy, and is released',
  'A scan sweeps every package; one vulnerable package blocks the release until it is patched',
  'A cluster of three nodes; one pod crash-loops and is replaced',
  'A failure spreads through a service map, then a trace runs from the symptom back to the root cause',
];

// One animated scene from lib/motion.ts, with a replay button.
export default function Motion({ scene }: { scene: 0 | 1 | 2 | 3 | 4 }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ctl = useRef<{ stop(): void; replay(): void } | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    ctl.current = mount(ref.current, scene);
    return () => ctl.current?.stop();
  }, [scene]);
  return (
    <div className="motion">
      <canvas ref={ref} role="img" aria-label={LABELS[scene]} />
      <button type="button" className="replay" onClick={() => ctl.current?.replay()}>↻ replay</button>
    </div>
  );
}
