import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { EntryMeta, EntryType, LangIndex, SeriesIndex } from '../../core/content.models';
import type { DictKey } from '../../core/i18n/i18n.types';
import { LocaleService } from '../../core/i18n/locale.service';
import { PATHS } from '../../core/routes.const';
import { SeoService } from '../../core/seo.service';
import { SITE } from '../../core/site.config';
import { EntryList } from '../../shared/entry-list/entry-list';
import { SeriesTiles } from '../../shared/series-tiles/series-tiles';
import { allLangPaths } from '../seo-helpers';

const LATEST_POSTS = 5;
const LATEST_NOTES = 5;
const LATEST_ARTICLES = 5;

/** Newest entries, at most one per series (a post outside a series counts as its own), so one busy series does not fill the list. */
export function latestPerSeries(entries: readonly EntryMeta[], max: number): EntryMeta[] {
  const seen = new Set<string>();
  return entries
    .filter((e) => {
      const group = e.series?.key ?? `${e.type}/${e.slug}`;
      if (seen.has(group)) return false;
      seen.add(group);
      return true;
    })
    .slice(0, max);
}

/** `/:lang` — what the blog is and where to start: series (in order), latest posts, latest notes (hidden while there are none). */
import { Button } from '@mushilu-san/ui/primitives';

@Component({
  selector: 'nb-home-page',
  imports: [RouterLink, Button, EntryList, SeriesTiles],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-pagefind-ignore': '' },
})
export class HomePage {
  readonly index = input.required<LangIndex>();
  readonly series = input.required<SeriesIndex>();

  protected readonly locale = inject(LocaleService);
  protected readonly paths = PATHS;
  protected readonly tagLabels = computed(() => Object.fromEntries(this.index().tags.map((t) => [t.tag, t.label])));
  protected readonly posts = computed(() =>
    latestPerSeries(this.index().entries.filter((e) => e.type === 'post'), LATEST_POSTS),
  );
  /** Totals shown in the hero; a kind with nothing in it is left out. */
  protected readonly stats = computed(() => {
    const count = (type: EntryType) => this.index().entries.filter((e) => e.type === type).length;
    const all: { key: DictKey; count: number }[] = [
      { key: 'nav.posts', count: count('post') },
      { key: 'nav.articles', count: count('article') },
      { key: 'nav.series', count: this.series().length },
      { key: 'nav.notes', count: count('note') },
    ];
    return all.filter((s) => s.count > 0);
  });
  protected readonly articles = computed(() =>
    this.index().entries.filter((e) => e.type === 'article').slice(0, LATEST_ARTICLES),
  );
  protected readonly notes = computed(() =>
    this.index().entries.filter((e) => e.type === 'note').slice(0, LATEST_NOTES),
  );

  constructor() {
    const seo = inject(SeoService);
    effect(() => {
      const lang = this.locale.lang();
      seo.set({
        lang,
        title: SITE.title[lang],
        description: SITE.description[lang],
        path: PATHS.home(lang),
        alternates: allLangPaths(PATHS.home),
      });
    });
  }
}
