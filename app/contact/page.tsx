import type { Metadata } from 'next';
import PageHead from '@/components/PageHead';
import { PROFILE } from '@/content/site';

export const metadata: Metadata = { title: 'Contact' };

const MAIL = <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>;
const PIN = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>;

export default function Contact() {
  return (
    <>
      <PageHead title="Contact" lede="I’m open to DevSecOps and cloud engineering roles. Email or LinkedIn is the fastest way to reach me." />
      <div className="wrap">
        <ul className="contact-rows">
          <li>
            <span className="ci">{MAIL}</span>
            <span><span className="k">Email</span><a className="v" id="mail" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a></span>
            <button className="ob" type="button" data-copy="mail">Copy</button>
          </li>
          <li>
            <span className="ci"><i className="devicon-linkedin-plain" aria-hidden="true" /></span>
            <span><span className="k">LinkedIn</span><a className="v" href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">linkedin.com/in/aymane-kenbouch</a></span>
            <a className="ob" href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">Open ↗</a>
          </li>
          <li>
            <span className="ci"><i className="devicon-github-original" aria-hidden="true" /></span>
            <span><span className="k">GitHub</span><a className="v" href={PROFILE.github} target="_blank" rel="noopener noreferrer">github.com/AymaneK24</a></span>
            <a className="ob" href={PROFILE.github} target="_blank" rel="noopener noreferrer">Open ↗</a>
          </li>
          <li>
            <span className="ci">{PIN}</span>
            <span><span className="k">Location</span><span className="v">{PROFILE.location} · open to remote and relocation</span></span>
            <span />
          </li>
        </ul>
      </div>
    </>
  );
}
