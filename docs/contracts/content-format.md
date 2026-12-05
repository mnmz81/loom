# Contract: content format (source Markdown)

Consumed by: pipeline (`scripts/content`), seed content (`content/`).
Output JSON shape lives in `src/app/core/content.models.ts`; sample output in `src/testing/fixtures/content/`.

## Layout

```
content/
  posts/<slug>/he.md        # a post in Hebrew
  posts/<slug>/en.md        # optional translation (same folder = same entry)
  articles/<slug>/he.md|en.md  # articles and news: theory, new technologies (tab "Articles & news")
  notes/<slug>/he.md|en.md  # short notes / TIL
  series/<key>.yaml         # one file per series
  tags.yaml                 # optional display labels per tag
  certificates.yaml         # optional course certificates
public/images/<slug>/...    # images, referenced as /images/<slug>/file.png
public/certificates/<key>.* # certificate files, referenced as /certificates/<key>.png
```

- `<slug>` and `<key>`: lowercase Latin kebab-case `^[a-z0-9]+(-[a-z0-9]+)*$`. The slug is the URL and the translation key (Hebrew titles still get a Latin slug).
- An entry folder holds 1–2 files named exactly `he.md` / `en.md`. Anything else in the folder is an error.
- Same slug under more than one of `posts/`, `articles/`, `notes/` is an error.

## Frontmatter (YAML, strict — unknown keys fail the build)

Quote `title` and `summary` values (they often contain `: `). Unquoted `YYYY-MM-DD` dates are fine (the pipeline normalizes YAML dates).

### Post (`content/posts/<slug>/<lang>.md`)
| Key | Type | Rules |
|---|---|---|
| `title` | string | required, non-empty |
| `summary` | string | required, 1–200 chars |
| `date` | `YYYY-MM-DD` | required |
| `updated` | `YYYY-MM-DD` | optional, ≥ `date` |
| `tags` | string[] | required, ≥ 1, each kebab-case Latin |
| `draft` | boolean | optional, default `false` |
| `cover` | string | optional, starts with `/images/` |
| `series` | `{ key: string, order: int ≥ 1 }` | optional; `key` must exist in `content/series/`; `order` unique per series across entries (both translations of one entry share it) |

### Article (`content/articles/<slug>/<lang>.md`)
Theory, explainers and news about new technology; posts stay the practical, teaching entries. Same keys as a post **except `series`** (not allowed): `title`, `summary` (1–200 chars), `date`, `updated`, `tags`, `draft`, `cover`. URL: `/<lang>/articles/<slug>`; list at `/<lang>/articles`. The same rules apply (he/en parity, shared facts, 6-minute limit).

### Note (`content/notes/<slug>/<lang>.md`)
| Key | Type | Rules |
|---|---|---|
| `title` | string | required |
| `date` | `YYYY-MM-DD` | required |
| `updated` | `YYYY-MM-DD` | optional, ≥ `date` |
| `tags` | string[] | required, ≥ 1, kebab-case |
| `draft` | boolean | optional |

### Translations
`date`, `tags`, `series` and `cover` are shared facts: when both `he.md` and `en.md` exist they must be equal, otherwise the build fails naming both files. `title`, `summary`, `updated`, `draft` and the body text are per language, but the body's skeleton is shared: both bodies must have the same number of `##` and `###` headings, the same number of code blocks and the same images (`scripts/content/parity.ts`), otherwise the build fails naming both files and the difference. A draft translation is treated as missing in production.

## `content/series/<key>.yaml`
```yaml
title:
  he: לומדים ראסט      # required
  en: Learning Rust    # required
description:            # optional, per language
  he: הערות מהדרך ללמוד ראסט.
  en: Notes from learning Rust.
order: 3                # optional int ≥ 1, unique across series: position on the series list and home page
track:                  # optional: series that form one learning track share the same track title
  he: בינה מלאכותית
  en: AI
```
A series with no published posts is still listed (empty). `series.json` is sorted by `order` (series without one come last), then key. Give consecutive `order` values to the series of one track: the site shows them as one tile with numbered steps, and drops a leading `<track>: ` from their titles inside it.

## `content/tags.yaml` (optional)
```yaml
rust: { he: ראסט, en: Rust }
angular: { he: אנגולר, en: Angular }
```
Keys must be kebab-case. Missing tag or language → label = the key.

## `content/certificates.yaml` (optional)
Add entries with `npm run add-certificate -- <file> --title "..." --issuer "..." --date YYYY-MM-DD [--key k] [--url https://...] [--tags a,b]`: it copies the file to `public/certificates/<key>.<ext>` and, for a PDF, writes a PNG of the first page next to it.
```yaml
- key: claude-code-in-action        # required, kebab-case, unique
  title: Claude Code in Action      # required, course name in its original language
  issuer: Anthropic                 # required
  date: 2026-10-25                  # required
  image: /certificates/claude-code-in-action.png   # required, a picture (png/jpg/webp), shown on the card
  file: /certificates/claude-code-in-action.pdf    # optional, the original; the card links to it instead of the image
  url: https://verify.skilljar.com/c/...           # optional, https verify link
  tags: [ai]                        # optional; each must be a tag of a published entry
```
Output: `public/content/certificates.json`, newest first. The page is `/<lang>/certificates`.

## Body
CommonMark + GFM tables/linkify; raw HTML disabled. Fenced code with a language gets Shiki highlighting (light + dark). `##` and `###` headings form the TOC. Images: `![alt](/images/<slug>/x.png)`. Code blocks always render left-to-right.

Length: each translation is at most **6 minutes** to read (200 words per minute, code included, `readingMinutes` in `scripts/content/markdown.ts`); a longer one fails the build. A bigger topic is split into a series. The cheat sheets in `REFERENCE_PAGES` (`scripts/content/collect.ts`) are exempt.

## Example
```markdown
---
title: "ראסט: השאלה (Borrowing)"
summary: "איך & ו-&mut עובדים ולמה הקומפיילר מתלונן."
date: 2026-10-05
tags: [rust]
series: { key: learning-rust, order: 2 }
---

טקסט בעברית...

## דוגמה

​```rust
let x = 1;
​```
```
