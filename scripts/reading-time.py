#!/usr/bin/env python3
# Usage: python3 scripts/reading-time.py [slug ...]   (no args = every post and article)
# Prints words and reading minutes (same rule as scripts/content/markdown.ts: 200 wpm, rounded)
# per language, plus how many words to cut to drop one minute. Rows over the 6-minute limit
# (scripts/content/collect.ts MAX_READING_MINUTES) end with OVER; REFERENCE_PAGES are exempt.
import glob, os, re, sys

RX = re.compile(r"[^\W_][\w'’-]*", re.U)
content = os.path.join(os.path.dirname(__file__), '..', 'content')
dirs = {os.path.basename(d): d for d in glob.glob(os.path.join(content, '*', '*')) if os.path.isfile(os.path.join(d, 'en.md'))}
slugs = sys.argv[1:] or sorted(dirs)
for slug in slugs:
    if slug not in dirs:
        sys.exit(f'{slug}: no content/<posts|articles|notes>/{slug}/en.md')
    cells, over = [], False
    exempt = slug in ('git-commands', 'linux-commands')
    for lang in ('en', 'he'):
        text = open(os.path.join(dirs[slug], f'{lang}.md')).read().split('---', 2)[2]
        w = len(RX.findall(text))
        m = max(1, round(w / 200))
        cut = max(0, int(w - (m - 0.5) * 200) + 1) if m > 1 else 0
        over = over or m > 6
        cells.append(f'{lang} {w:5}w {m:2}m (-1m: {cut:3}w)')
    print(f'{slug:30} ' + ' | '.join(cells) + ('  OVER' if over and not exempt else ''))
