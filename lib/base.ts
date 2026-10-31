// Prefix for files in public/ when the site lives under /<repo>/ on GitHub Pages.
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const asset = (p: string) => (p && p.startsWith('/') ? BASE + p : p);
