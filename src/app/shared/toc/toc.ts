import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Toc as MuiToc } from '@mushilu-san/ui/navigation';
import type { TocItem } from '../../core/content.models';
import { LocaleService } from '../../core/i18n/locale.service';

@Component({
  selector: 'nb-toc',
  imports: [MuiToc],
  templateUrl: './toc.html',
  styleUrl: './toc.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Toc {
  readonly items = input.required<TocItem[]>();

  protected readonly locale = inject(LocaleService);
}
