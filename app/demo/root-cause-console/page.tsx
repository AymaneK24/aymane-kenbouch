import type { Metadata } from 'next';
import Link from 'next/link';
import '../demo.css';
import RccDemo from '@/components/demo/RccDemo';

export const metadata: Metadata = { title: 'Root Cause Console demo', description: 'An outage investigated with Root Cause Console, step by step, with sample data.' };

export default function Demo() {
  return (
    <div className="wrap page">
      <h1>Root Cause Console demo</h1>
      <p className="lede">Eight screens from one outage at Kestrelle, a fictional company. The data is sample data. Use the buttons or the arrow keys.</p>
      <p><Link href="/projects/root-cause-console/">Back to the case study</Link></p>
      <RccDemo />
    </div>
  );
}
