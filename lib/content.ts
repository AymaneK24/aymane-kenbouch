// Reads the Markdown files in content/blog and content/projects at build time.
// Files whose name starts with "_" (the templates) are ignored.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { renderMarkdown, type Heading } from './markdown';
import type { SketchSpec } from '@/components/Sketch';

export type Cover = { image?: string; alt?: string; sketch?: SketchSpec };

export type Project = {
  slug: string; title: string; summary: string; result: string;
  categories: string[]; tags: string[]; role: string; year: string; order: number;
  live: string; repo: string; demo: string; cover: Cover; html: string; headings: Heading[];
  stack: { name: string; does: string }[];
  kpis: { value: string; label: string }[]; isNew: boolean;
};

export type Post = {
  slug: string; title: string; date: string; category: string; tags: string[];
  excerpt: string; cover: Cover; html: string; headings: Heading[]; minutes: number; draft: boolean;
};

const ROOT = path.join(process.cwd(), 'content');

function files(dir: string): string[] {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((f) => f.endsWith('.md') && !f.startsWith('_'));
}

function asDate(v: unknown): string {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v || '').slice(0, 10);
}

export function getProjects(): Project[] {
  return files('projects').map((f) => {
    const { data, content } = matter(fs.readFileSync(path.join(ROOT, 'projects', f), 'utf8'));
    const { html, headings } = renderMarkdown(content);
    return {
      slug: f.replace(/\.md$/, ''),
      title: data.title || 'Untitled project',
      summary: data.summary || '',
      result: data.result || '',
      categories: data.categories || [],
      tags: data.tags || [],
      role: data.role || 'DevSecOps & Cloud Engineer',
      year: String(data.year || ''),
      order: Number(data.order ?? 999),
      live: data.live || '',
      repo: data.repo || '',
      demo: data.demo || '',
      stack: data.stack || (data.tags || []).map((name: string) => ({ name, does: '' })),
      cover: data.cover || {},
      kpis: data.kpis || [],
      isNew: Boolean(data.new),
      html, headings,
    };
  }).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export function getPosts(): Post[] {
  return files('blog').map((f) => {
    const { data, content } = matter(fs.readFileSync(path.join(ROOT, 'blog', f), 'utf8'));
    const { html, headings } = renderMarkdown(content);
    const words = content.split(/\s+/).filter(Boolean).length;
    return {
      slug: f.replace(/\.md$/, ''),
      title: data.title || 'Untitled post',
      date: asDate(data.date),
      category: data.category || 'General',
      tags: data.tags || [],
      excerpt: data.excerpt || '',
      cover: data.cover || {},
      draft: Boolean(data.draft),
      minutes: Math.max(1, Math.round(words / 220)),
      html, headings,
    };
  }).filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
