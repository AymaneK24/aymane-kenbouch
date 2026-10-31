import Link from 'next/link';
import { PROFILE, INTRO, EXPERTISE } from '@/content/site';
import { asset } from '@/lib/base';

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <p className="kick">{PROFILE.role}</p>
            <h1>Hi, I’m {PROFILE.name}.</h1>
            <p className="lede">{INTRO}</p>
            <div className="obs">
              <Link className="ob fill" href="/projects/">See my projects</Link>
              <Link className="ob" href="/blog/">Read the blog</Link>
              <a className="ob" href={asset(PROFILE.resume)} download>Download my resume</a>
            </div>
          </div>
          <div className="portrait">
            <img src={asset(PROFILE.photo)} alt={`Portrait of ${PROFILE.name}`} />
            <span className="hn" aria-hidden="true">
              <svg viewBox="0 0 70 50"><path d="M4 46 C 20 30, 40 18, 64 6" /><path d="M52 6 L64 6 L60 18" /></svg>
              CS Engineer, EMI
            </span>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="sec-head"><h2>My expertise</h2><span className="hn2">what I bring to a team</span></div>
          <div className="exp">{EXPERTISE.map((e) => <div key={e}>{e}</div>)}</div>
        </div>
      </section>
    </>
  );
}
