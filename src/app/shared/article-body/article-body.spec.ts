import { TestBed } from '@angular/core/testing';
import type { Entry, Lang } from '../../core/content.models';
import { LocaleService } from '../../core/i18n/locale.service';
import enNoteJson from '../../../testing/fixtures/content/en/notes/git-undo-last-commit.json';
import hePostJson from '../../../testing/fixtures/content/he/posts/rust-borrowing.json';
import { ArticleBody } from './article-body';

const hePost = hePostJson as Entry;
const enNote = enNoteJson as Entry;
const shikiHtml =
  '<p>x</p><pre class="shiki" dir="ltr" tabindex="0" style="--shiki-light-bg:#fff;--shiki-dark-bg:#000">' +
  '<code><span class="line"><span style="--shiki-light:#111;--shiki-dark:#eee">a</span></span>\n' +
  '<span class="line"><span>b</span></span></code></pre><pre><code>second</code></pre>';

async function render(lang: Lang, html: string) {
  TestBed.inject(LocaleService).setLang(lang);
  const fixture = TestBed.createComponent(ArticleBody);
  fixture.componentRef.setInput('html', html);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('ArticleBody', () => {
  afterEach(() => {
    TestBed.inject(LocaleService).setLang('he');
  });

  it('renders the pipeline HTML as an indexable prose block, keeping Shiki style variables', async () => {
    const { el } = await render('en', shikiHtml);
    const body = el.querySelector('.prose');
    expect(body?.hasAttribute('data-pagefind-body')).toBe(true);
    const token = body?.querySelector('.line span');
    expect(token?.getAttribute('style')).toContain('--shiki-light:#111');
    expect(body?.querySelector('pre')?.getAttribute('style')).toContain('--shiki-dark-bg:#000');
  });

  it('renders the Hebrew fixture body (he)', async () => {
    const { el } = await render('he', hePost.html);
    expect(el.querySelector('#example')?.textContent).toBe('Example');
    expect(el.querySelector('pre')?.getAttribute('dir')).toBe('ltr');
  });

  it('wraps each <pre> in a left-to-right frame with a Hebrew-labelled copy button (he)', async () => {
    const { el } = await render('he', shikiHtml);
    const frames = [...el.querySelectorAll('.mui-code-block')];
    expect(frames.length).toBe(2);
    expect(frames.every((f) => f.getAttribute('dir') === 'ltr')).toBe(true);
    expect(frames.every((f) => f.querySelector('pre') !== null)).toBe(true);
    const buttons = [...el.querySelectorAll('mui-copy-button')];
    expect(buttons.length).toBe(2);
    expect(buttons[0].textContent).toContain('העתקה');
  });

  it('labels the copy button in English (en)', async () => {
    const { el } = await render('en', enNote.html);
    expect(el.querySelector('mui-copy-button')?.textContent).toContain('Copy');
  });
});
