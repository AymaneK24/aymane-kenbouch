import { logoFor } from '@/lib/logos';
import { asset } from '@/lib/base';

// A technology chip: its logo when we have one, then its name.
export default function Tech({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const logo = logoFor(name);
  return (
    <span className={`tech tech-${size}`}>
      {logo ? <img className={logo.mono ? 'mono' : undefined} src={asset(logo.src)} alt="" loading="lazy" /> : <i aria-hidden="true">{'{ }'}</i>}
      {name}
    </span>
  );
}
