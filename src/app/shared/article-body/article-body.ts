import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { CodeBlock } from '@mushilu-san/ui/primitives';
import { LocaleService } from '../../core/i18n/locale.service';

/**
 * Renders an entry's pipeline HTML with the library's `mui-prose` styles; `muiCodeBlock` adds a copy
 * button to every <pre> in the browser (Shiki's inline --shiki-* variables and classes are left as they are).
 */
@Component({
  selector: 'nb-article-body',
  imports: [CodeBlock],
  templateUrl: './article-body.html',
  styleUrl: './article-body.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleBody {
  readonly html = input.required<string>();

  protected readonly locale = inject(LocaleService);
  private readonly sanitizer = inject(DomSanitizer);

  // Trusted: `html` is Entry.html, produced at build time by this repo's own content pipeline from the
  // repo's Markdown (raw HTML disabled, Shiki-highlighted). Bypassing keeps Shiki's inline
  // --shiki-light/--shiki-dark style variables, which Angular's sanitizer would strip.
  protected readonly safeHtml = computed(() => this.sanitizer.bypassSecurityTrustHtml(this.html()));
}
