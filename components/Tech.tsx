import { logoFor, initials } from '@/lib/logos';
import { asset } from '@/lib/base';

// One tool on a project page: its logo (or initials), its name and what it did in this project.
export default function Tool({ name, does }: { name: string; does?: string }) {
  const logo = logoFor(name);
  return (
    <div className="tool">
      <span className="logo">{logo ? <img src={asset(logo.src)} alt="" loading="lazy" /> : initials(name)}</span>
      <div><b>{name}</b>{does ? <span>{does}</span> : null}</div>
    </div>
  );
}
