import type { Metadata } from 'next';
import PageHead from '@/components/PageHead';
import { SKILLS } from '@/content/site';

export const metadata: Metadata = { title: 'Skills' };

export default function Skills() {
  return (
    <>
      <PageHead title="Skills" lede="The tools I use to build, secure and run software." />
      <div className="wrap">
        <div className="skills">
          {SKILLS.map((g) => (
            <section key={g.group} className="sk">
              <h3>{g.group}</h3>
              <div className="chips">{g.items.map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
