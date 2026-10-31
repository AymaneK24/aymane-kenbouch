// Creates a new blog post or project from its template.
//   npm run new:post -- "My post title"
//   npm run new:project -- "My project title"
import fs from 'node:fs';
import path from 'node:path';

const [kind, ...words] = process.argv.slice(2);
const title = words.join(' ').trim();
if (!['post', 'project'].includes(kind) || !title) {
  console.log('Usage:\n  npm run new:post -- "My post title"\n  npm run new:project -- "My project title"');
  process.exit(1);
}
const dir = path.join('content', kind === 'post' ? 'blog' : 'projects');
const slug = title.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
const file = path.join(dir, slug + '.md');
if (fs.existsSync(file)) { console.error('Already exists: ' + file); process.exit(1); }

let text = fs.readFileSync(path.join(dir, '_template.md'), 'utf8');
text = text.replace(/^# .*\n/gm, '');                                   // drop the template's help comments
text = text.replace(/^title: ".*"$/m, 'title: "' + title.replace(/"/g, '\\"') + '"');
text = text.replace(/^date: .*$/m, (l) => 'date: ' + new Date().toISOString().slice(0, 10) + l.replace(/^date: \S+/, ''));
fs.writeFileSync(file, text);
console.log('Created ' + file + '\nEdit it, then run "npm run dev" to preview at http://localhost:3000');
