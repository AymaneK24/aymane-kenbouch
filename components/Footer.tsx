import { PROFILE } from '@/content/site';

export default function Footer() {
  return (
    <footer className="foot" id="contact">
      <div className="wrap">
        <a className="mail" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
        <p>{PROFILE.location}</p>
        <p className="links"><a href={PROFILE.linkedin}>LinkedIn</a><a href={PROFILE.github}>GitHub</a></p>
      </div>
    </footer>
  );
}
