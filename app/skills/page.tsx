import type { Metadata } from 'next';
import PageHead from '@/components/PageHead';
import Tech from '@/components/Tech';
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
              <h3><span>{g.group}</span><span>{String(g.items.length).padStart(2, '0')}</span></h3>
              <div className="chips">{g.items.map((s) => <Tech key={s} name={s} />)}</div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
