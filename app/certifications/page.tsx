import type { Metadata } from 'next';
import PageHead from '@/components/PageHead';
import { CERTS } from '@/content/site';
import { asset } from '@/lib/base';

export const metadata: Metadata = { title: 'Certifications' };

export default function Certifications() {
  return (
    <>
      <PageHead title="Certifications" lede="Click a badge to see its official verification." />
      <div className="wrap">
        <div className="badges">
          {CERTS.map((c) => (
            <a key={c.name} className="bdg" href={c.verify} target="_blank" rel="noopener noreferrer">
              <img src={asset(c.image)} alt={`${c.name} badge`} />
              <span>{c.name}</span>
              <small>Verify ↗</small>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
