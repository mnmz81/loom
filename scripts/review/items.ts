// Reads content/{posts,articles,notes} for the review list. Read-only; never writes to content/.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';

export interface LangInfo {
  title: string;
  summary: string;
  draft: boolean;
  minutes: number;
}
export interface Item {
  key: string; // post/<slug> | article/<slug> | note/<slug>
  type: 'post' | 'article' | 'note';
  slug: string;
  date: string;
  tags: string[];
  series?: string;
  langs: { he?: LangInfo; en?: LangInfo };
}

const SEGMENT = { post: 'posts', article: 'articles', note: 'notes' } as const;
const dateStr = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? ''));

export function listItems(contentDir: string): Item[] {
  const items: Item[] = [];
  for (const type of ['post', 'article', 'note'] as const) {
    const root = join(contentDir, SEGMENT[type]);
    if (!existsSync(root)) continue;
    for (const slug of readdirSync(root).filter((n) => !n.startsWith('.')).sort()) {
      const item: Item = { key: `${type}/${slug}`, type, slug, date: '', tags: [], langs: {} };
      for (const lang of ['he', 'en'] as const) {
        const file = join(root, slug, `${lang}.md`);
        if (!existsSync(file)) continue;
        const { data, content } = matter(readFileSync(file, 'utf8'));
        item.date ||= dateStr(data['date']);
        if (!item.tags.length && Array.isArray(data['tags'])) item.tags = data['tags'].map(String);
        item.series ||= data['series']?.key;
        const words = content.split(/\s+/).filter(Boolean).length;
        item.langs[lang] = {
          title: String(data['title'] ?? slug),
          summary: String(data['summary'] ?? ''),
          draft: data['draft'] === true,
          minutes: Math.max(1, Math.round(words / 200)),
        };
      }
      items.push(item);
    }
  }
  return items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** Raw Markdown of one language of one entry; undefined when it does not exist. */
export function readBody(contentDir: string, key: string, lang: string): string | undefined {
  const m = /^(post|article|note)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(key);
  if (!m || (lang !== 'he' && lang !== 'en')) return undefined;
  const file = join(contentDir, SEGMENT[m[1] as keyof typeof SEGMENT], m[2], `${lang}.md`);
  return existsSync(file) ? readFileSync(file, 'utf8') : undefined;
}
