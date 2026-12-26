import { PROFILE } from '@/content/site';

export default function Footer() {
  return (
    <footer className="foot" id="contact">
      <div className="wrap">
        <a className="mail" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
        <p>{PROFILE.location}</p>
        <p className="links"><a href={PROFILE.linkedin}>LinkedIn</a><a href={PROFILE.github}>GitHub</a></p>
        <p className="colophon">This site is a static Next.js build. GitHub Actions checks types, links and dependencies on every push, then deploys it. <a href={PROFILE.source}>View the source on GitHub</a></p>
      </div>
    </footer>
  );
}
