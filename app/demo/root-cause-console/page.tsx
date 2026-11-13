import type { Metadata } from 'next';
import Link from 'next/link';
import '@fontsource/schibsted-grotesk/latin-400.css';
import '@fontsource/schibsted-grotesk/latin-500.css';
import '@fontsource/schibsted-grotesk/latin-600.css';
import '@fontsource/schibsted-grotesk/latin-700.css';
import '../demo.css';
import RccDemo from '@/components/demo/RccDemo';

export const metadata: Metadata = { title: 'Root Cause Console: live demo', description: 'A guided walk through Root Cause Console with sample data, from the first alert to the root cause.' };

export default function Demo() {
  return (
    <>
      <div className="wrap demo-head">
        <p className="crumbs"><Link href="/projects/root-cause-console/">← Root Cause Console</Link></p>
        <h1>Live demo</h1>
        <p className="lede">A walk through the console during an outage at Kestrelle, a fictional company. The data is sample data; the screens are the product’s. Use <b>Next</b> or the arrow keys.</p>
      </div>
      <div className="wrap wide"><RccDemo /></div>
    </>
  );
}
