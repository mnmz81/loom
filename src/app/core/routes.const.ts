// CONTRACT (Wave 0). Every in-app URL is built here. Absolute router paths (start with '/'),
// the router resolves them against <base href>. Used with [routerLink].
import { type EntryType, type Lang, TYPE_SEGMENT } from './content.models';

export const PATHS = {
  home: (lang: Lang) => `/${lang}`,
  /** List page `page` (1-based); page 1 is the plain list URL. */
  posts: (lang: Lang, page = 1) => (page > 1 ? `/${lang}/posts/page/${page}` : `/${lang}/posts`),
  notes: (lang: Lang, page = 1) => (page > 1 ? `/${lang}/notes/page/${page}` : `/${lang}/notes`),
  articles: (lang: Lang, page = 1) => (page > 1 ? `/${lang}/articles/page/${page}` : `/${lang}/articles`),
  entry: (lang: Lang, type: EntryType, slug: string) => `/${lang}/${TYPE_SEGMENT[type]}/${slug}`,
  seriesList: (lang: Lang) => `/${lang}/series`,
  series: (lang: Lang, key: string) => `/${lang}/series/${key}`,
  certificates: (lang: Lang) => `/${lang}/certificates`,
  tag: (lang: Lang, tag: string) => `/${lang}/tags/${tag}`,
  search: (lang: Lang) => `/${lang}/search`,
  accessibility: (lang: Lang) => `/${lang}/accessibility`,
  rss: (lang: Lang) => `/rss-${lang}.xml`,
  notFound: () => '/404',
} as const;

/** List page of one entry type. */
export const listPath = (type: EntryType): ((lang: Lang, page?: number) => string) =>
  type === 'post' ? PATHS.posts : type === 'article' ? PATHS.articles : PATHS.notes;

/** Same page in another language: swaps the leading /<lang> segment. '/he/posts' → '/en/posts'. */
/** URLs without a language prefix ('/', '/404') map to that language's home. Query/hash are dropped. */
export function swapLang(url: string, to: Lang): string {
  const path = url.split(/[?#]/)[0];
  return /^\/(he|en)(\/|$)/.test(path) ? path.replace(/^\/(he|en)/, `/${to}`) : `/${to}`;
}
