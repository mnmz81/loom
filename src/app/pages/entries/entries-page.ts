import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { EntryType, LangIndex } from '../../core/content.models';
import { LocaleService } from '../../core/i18n/locale.service';
import type { DictKey } from '../../core/i18n/i18n.types';
import { PATHS, listPath } from '../../core/routes.const';
import { SeoService } from '../../core/seo.service';
import { EntryList } from '../../shared/entry-list/entry-list';
import { pageItems, pageTotal } from '../pagination';
import { allLangPaths } from '../seo-helpers';

const TOP_TAGS = 10;

const LIST_TEXT: Record<EntryType, { title: DictKey; latest: DictKey }> = {
  post: { title: 'nav.posts', latest: 'list.latestPosts' },
  article: { title: 'nav.articles', latest: 'list.latestArticles' },
  note: { title: 'nav.notes', latest: 'list.latestNotes' },
};

import { AccordionItem } from '@mushilu-san/ui/data-display';
import { Pagination } from '@mushilu-san/ui/navigation';
import { Chip } from '@mushilu-san/ui/primitives';

/**
 * `/:lang/posts`, `/:lang/articles`, `/:lang/notes` and their `/page/:page` pages — one page of entries of one type
 * (route `data: { type }`, `page` from `listPageResolver`).
 */
@Component({
  selector: 'nb-entries-page',
  imports: [RouterLink, AccordionItem, Chip, EntryList, Pagination],
  templateUrl: './entries-page.html',
  styleUrl: './entries-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-pagefind-ignore': '' },
})
export class EntriesPage {
  readonly index = input.required<LangIndex>();
  readonly type = input.required<EntryType>();
  /** 1-based page number. */
  readonly page = input(1, { transform: numberAttribute });

  protected readonly locale = inject(LocaleService);
  protected readonly title = computed(() => this.locale.t(LIST_TEXT[this.type()].title));
  protected readonly entries = computed(() => this.index().entries.filter((e) => e.type === this.type()));
  protected readonly pageEntries = computed(() => pageItems(this.entries(), this.page()));
  protected readonly pageCount = computed(() => pageTotal(this.entries().length));
  protected readonly tagLabels = computed(() => Object.fromEntries(this.index().tags.map((t) => [t.tag, t.label])));
  protected readonly topTags = computed(() => this.index().tags.slice(0, TOP_TAGS));
  protected readonly moreTags = computed(() => this.index().tags.slice(TOP_TAGS));

  protected tagPath(tag: string): string {
    return PATHS.tag(this.locale.lang(), tag);
  }

  private readonly location = inject(Location);

  /** Real hrefs for the pager, so they include `<base href>`. */
  protected readonly pageHref = (page: number): string =>
    this.location.prepareExternalUrl(listPath(this.type())(this.locale.lang(), page));
  protected readonly pageLabel = (n: number): string => this.locale.t('pager.page', { n });

  constructor() {
    const seo = inject(SeoService);
    effect(() => {
      const lang = this.locale.lang();
      const page = this.page();
      const paths = listPath(this.type());
      seo.set({
        lang,
        title: page > 1 ? this.locale.t('pager.title', { title: this.title(), n: page }) : this.title(),
        description: this.locale.t(LIST_TEXT[this.type()].latest),
        path: paths(lang, page),
        alternates: allLangPaths((l) => paths(l, page)),
      });
    });
  }
}
