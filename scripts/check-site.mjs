// Checks the built site in out/: every internal link, image and #anchor must exist.
//   npm run build && npm run check
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'out';
const base = process.env.BASE_PATH || '';
const pages = fs.readdirSync(OUT, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const html = new Map(pages.map((f) => [path.normalize(f), fs.readFileSync(path.join(OUT, f), 'utf8')]));
const problems = [];

for (const [file, text] of html) {
  const body = text.replace(/<script[\s\S]*?<\/script>/g, '');
  for (const [, url] of body.matchAll(/<(?:a|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
    if (/^(https:|mailto:)/.test(url)) continue;
    if (url.startsWith('http:')) { problems.push(`${file}: not HTTPS: ${url}`); continue; }
    const [target, anchor] = url.split('#');
    let page = file;
    if (target) {
      if (!target.startsWith(base + '/')) { problems.push(`${file}: outside the site: ${url}`); continue; }
      page = path.normalize(decodeURI(target.slice(base.length + 1)) + (target.endsWith('/') ? 'index.html' : ''));
      if (!fs.existsSync(path.join(OUT, page))) { problems.push(`${file}: missing: ${url}`); continue; }
    }
    if (anchor && !html.get(page)?.includes(`id="${anchor}"`)) problems.push(`${file}: no such anchor: ${url}`);
  }
  for (const [img] of body.matchAll(/<img\b[^>]*>/g)) if (!/\salt="[^"]+"/.test(img)) problems.push(`${file}: image without alt text: ${img.slice(0, 90)}`);
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`${html.size} pages checked: links, anchors and images are fine.`);
