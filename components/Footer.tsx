import { PROFILE } from '@/content/site';

export default function Footer() {
  return (
    <footer className="foot" id="contact">
      <div className="wrap sec">
        <h2>Contact</h2>
        <div>
          <p>{PROFILE.looking}</p>
          <ul className="plain">
            <li><a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a></li>
            <li><a href={PROFILE.linkedin}>linkedin.com/in/aymane-kenbouch</a></li>
            <li><a href={PROFILE.github}>github.com/AymaneK24</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
