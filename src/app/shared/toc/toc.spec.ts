import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { Entry, Lang, TocItem } from '../../core/content.models';
import { LocaleService } from '../../core/i18n/locale.service';
import hePostJson from '../../../testing/fixtures/content/he/posts/rust-borrowing.json';
import { Toc } from './toc';

@Component({ template: '' })
class Blank {}

const hePost = hePostJson as Entry;
const items: TocItem[] = [
  ...hePost.toc,
  { id: 'details', text: 'פרטים', depth: 3 },
  { id: 'summary', text: 'סיכום', depth: 2 },
];

async function render(lang: Lang, tocItems: TocItem[]) {
  TestBed.inject(LocaleService).setLang(lang);
  const fixture = TestBed.createComponent(Toc);
  fixture.componentRef.setInput('items', tocItems);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Toc', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Blank }])],
    }),
  );
  afterEach(() => TestBed.inject(LocaleService).setLang('he'));

  it('is a nav named and titled in Hebrew (he)', async () => {
    const el = await render('he', items);
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('בעמוד הזה');
    const heading = el.querySelector('h2');
    expect(heading?.textContent?.trim()).toBe('בעמוד הזה');
  });

  it('is titled in English (en)', async () => {
    const el = await render('en', items);
    expect(el.querySelector('h2')?.textContent?.trim()).toBe('On this page');
  });

  it('links each heading by fragment on the current page and indents h3 items', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/he/posts/rust-borrowing');
    const el = await render('he', items);
    const links = [...el.querySelectorAll<HTMLAnchorElement>('a')];
    expect(links.map((a) => a.getAttribute('href')?.split('#')[1])).toEqual([
      'example',
      'details',
      'summary',
    ]);
    expect(links.map((a) => a.textContent?.trim())).toEqual(['Example', 'פרטים', 'סיכום']);
    const indents = [...el.querySelectorAll<HTMLElement>('li')].map((li) =>
      li.style.getPropertyValue('--mui-toc-indent'),
    );
    expect(indents[1]).not.toBe(indents[0]);
    expect(indents[2]).toBe(indents[0]);
  });

  it('is hidden with fewer than two items', async () => {
    expect((await render('he', hePost.toc)).querySelector('nav')).toBeNull();
    expect((await render('en', [])).querySelector('nav')).toBeNull();
  });

  it('is a disclosure that starts closed below 64rem and open from it', async () => {
    const view = document.defaultView!;
    const original = view.matchMedia;
    const stub = (wide: boolean) =>
      ((query: string) => ({ matches: wide && query === '(min-width: 64rem)' })) as typeof view.matchMedia;
    try {
      view.matchMedia = stub(false);
      expect((await render('he', items)).querySelector('details')?.hasAttribute('open')).toBe(false);
      view.matchMedia = stub(true);
      expect((await render('he', items)).querySelector('details')?.hasAttribute('open')).toBe(true);
    } finally {
      view.matchMedia = original;
    }
  });
});
