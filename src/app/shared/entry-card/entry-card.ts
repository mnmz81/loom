import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import type { EntryMeta, Lang } from '../../core/content.models';
import { LocaleService } from '../../core/i18n/locale.service';
import { PATHS } from '../../core/routes.const';
import { LangBadge } from '../lang-badge/lang-badge';
import { dirOf } from '../lang-dir';
import { TagList } from '../tag-list/tag-list';

import { EntryCard as MuiEntryCard } from '@mushilu-san/ui/data-display';
import { Badge } from '@mushilu-san/ui/primitives';

@Component({
  selector: 'nb-entry-card',
  imports: [MuiEntryCard, Badge, LangBadge, TagList],
  templateUrl: './entry-card.html',
  styleUrl: './entry-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntryCard {
  readonly entry = input.required<EntryMeta>();
  readonly headingLevel = input<2 | 3>(2);
  /** Extra (not in the contract table): tag display labels for nb-tag-list, e.g. from LangIndex.tags. */
  readonly tagLabels = input<Record<string, string> | undefined>(undefined);

  protected readonly locale = inject(LocaleService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  protected readonly href = computed(() => {
    const e = this.entry();
    return PATHS.entry(e.lang, e.type, e.slug);
  });
  /** The anchor's own href: includes <base href> (a routerLink adds it; the library renders a plain <a>). */
  protected readonly externalHref = computed(() => this.location.prepareExternalUrl(this.href()));
  /** Rows show only the main (first) tag; the post page shows them all. */
  protected readonly firstTag = computed(() => this.entry().tags.slice(0, 1));
  protected readonly typeLabel = computed(() => this.locale.t(`type.${this.entry().type}`));
  protected readonly date = computed(() => this.locale.formatDate(this.entry().date));
  /** The entry's language when it differs from the UI language (untranslated fallback), else null. */
  protected readonly foreignLang = computed<Lang | null>(() =>
    this.entry().lang !== this.locale.lang() ? this.entry().lang : null,
  );
  protected readonly foreignDir = computed(() => dirOf(this.foreignLang()));

  /** Plain clicks route in-app; modified clicks (new tab, download) keep the real href. */
  protected open(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void this.router.navigateByUrl(this.href());
  }
}
