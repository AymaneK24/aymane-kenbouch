// Markdown to HTML at build time.
// Code fences get a header with a file name and a Copy button, and are highlighted with Prism:
//   ```yaml title="azure-pipelines.yml"
// "##" headings get ids so the "On this page" box can link to them.
import { Marked, type Tokens } from 'marked';
import Prism from 'prismjs';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-hcl';
import 'prismjs/components/prism-docker';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-ini';
import 'prismjs/components/prism-diff';

export type Heading = { id: string; text: string };

const ALIASES: Record<string, string> = { sh: 'bash', shell: 'bash', zsh: 'bash', console: 'bash', yml: 'yaml', dockerfile: 'docker', tf: 'hcl', terraform: 'hcl', ts: 'typescript', js: 'javascript', py: 'python', toml: 'ini' };
const LABELS: Record<string, string> = { bash: 'Terminal', yaml: 'YAML', json: 'JSON', python: 'Python', hcl: 'Terraform', docker: 'Dockerfile', go: 'Go', typescript: 'TypeScript', javascript: 'JavaScript', text: 'Text', diff: 'Diff', ini: 'Config' };

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function slugify(s: string): string {
  return s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function renderMarkdown(src: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const used: Record<string, number> = {};
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      code(token: Tokens.Code) {
        const info = (token.lang || '').trim();
        const raw = (info.match(/^\S*/) || [''])[0].toLowerCase();
        const lang = ALIASES[raw] || raw || 'text';
        const title = (info.match(/title="([^"]+)"/) || info.match(/title=(\S+)/) || [])[1];
        const grammar = Prism.languages[lang];
        const body = grammar ? Prism.highlight(token.text, grammar, lang) : escapeHtml(token.text);
        const label = title || LABELS[lang] || lang;
        return '<div class="code"><div class="code-h"><span>' + escapeHtml(label) + '</span><button class="cp" type="button" aria-label="Copy code">Copy</button></div>' +
          '<pre class="language-' + lang + '"><code class="language-' + lang + '">' + body + '</code></pre></div>\n';
      },
      heading(token: Tokens.Heading) {
        const text = this.parser.parseInline(token.tokens);
        // Plain text for the "On this page" box and the id: tags removed, entities like &#39; turned back into characters.
        const plain = text.replace(/<[^>]+>/g, '')
          .replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
        let id = slugify(plain) || 'section';
        used[id] = (used[id] || 0) + 1;
        if (used[id] > 1) id += '-' + used[id];
        if (token.depth === 2) headings.push({ id, text: plain });
        return '<h' + token.depth + ' id="' + id + '">' + text + '</h' + token.depth + '>\n';
      },
      image(token: Tokens.Image) {
        // "/images/x.png" lives in public/; add the base path so it also works under /<repo>/ on GitHub Pages.
        const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
        const src = token.href.startsWith('/') ? base + token.href : token.href;
        return '<figure><img src="' + escapeHtml(src) + '" alt="' + escapeHtml(token.text) + '" loading="lazy">' + (token.title ? '<figcaption>' + escapeHtml(token.title) + '</figcaption>' : '') + '</figure>';
      },
      link(token: Tokens.Link) {
        const text = this.parser.parseInline(token.tokens);
        const external = /^https?:\/\//.test(token.href);
        return '<a href="' + escapeHtml(token.href) + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + text + '</a>';
      },
    },
  });
  // "- [planned] ..." in a list shows a Planned label, so nothing unfinished reads as done.
  const html = (marked.parse(src, { async: false }) as string).replace(/<li>(<p>)?\[planned\] /g, '<li>$1<span class="badge">Planned</span> ');
  return { html, headings };
}
