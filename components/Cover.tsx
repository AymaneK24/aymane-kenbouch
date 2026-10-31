import Sketch from './Sketch';
import type { Cover as CoverT } from '@/lib/content';
import { asset } from '@/lib/base';

// A project or post picture: an image file if one is given, otherwise the hand-drawn sketch.
export default function Cover({ cover, title, seedKey }: { cover: CoverT; title: string; seedKey: string }) {
  if (cover?.image) return <img src={asset(cover.image)} alt={cover.alt || title} loading="lazy" />;
  if (cover?.sketch) return <Sketch spec={cover.sketch} label={title} seedKey={seedKey} />;
  return <Sketch spec={{ flow: [title] }} label={title} seedKey={seedKey} />;
}
