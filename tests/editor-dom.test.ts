// SPDX-License-Identifier: GPL-3.0-or-later
import { readFileSync } from 'node:fs';
import {
  Window,
  type HTMLAnchorElement,
  type HTMLButtonElement,
  type HTMLElement,
  type HTMLInputElement,
  type HTMLSelectElement,
  type HTMLTextAreaElement,
} from 'happy-dom';
import { afterEach, expect, test, vi } from 'vitest';
import { draftKey, draftPreferenceKey } from '../src/draft.ts';
import { localize } from '../src/i18n.ts';

const markup = readFileSync('index.html', 'utf8');
let browser: Window;

function openEditor(language = 'en-US') {
  browser = new Window({
    url: 'https://boldemort.example/',
    width: 900,
    height: 600,
    settings: {
      enableJavaScriptEvaluation: false,
      disableCSSFileLoading: true,
      disableJavaScriptFileLoading: true,
    },
  });
  const doc = browser.document;
  doc.write(markup);
  Object.defineProperty(browser.navigator, 'language', { value: language });
  vi.useFakeTimers();
  vi.spyOn(browser, 'setTimeout').mockImplementation(
    globalThis.setTimeout as typeof browser.setTimeout,
  );
  vi.stubGlobal('window', browser);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('navigator', browser.navigator);
  vi.stubGlobal('Element', browser.Element);
  vi.stubGlobal('innerWidth', browser.innerWidth);
  vi.stubGlobal('innerHeight', browser.innerHeight);
  vi.stubGlobal('addEventListener', browser.addEventListener.bind(browser));
  vi.resetModules();
  return { doc, storage: browser.localStorage };
}

afterEach(async () => {
  vi.clearAllTimers();
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  await browser.happyDOM.close();
});

test('formats, switches, and restores the local draft through the editor', async () => {
  const { doc, storage } = openEditor();
  await import('../src/main.ts');
  const draft = doc.querySelector<HTMLTextAreaElement>('#editor')!;
  const bold = doc.querySelector<HTMLButtonElement>('[data-style=bold]')!;
  const markdown = doc.querySelector<HTMLButtonElement>(
    '[data-mode=markdown]',
  )!;
  const unicode = doc.querySelector<HTMLButtonElement>('[data-mode=unicode]')!;
  const keepDraft = doc.querySelector<HTMLInputElement>('#draft-saving')!;
  const undo = doc.querySelector<HTMLButtonElement>('#undo')!;
  const redo = doc.querySelector<HTMLButtonElement>('#redo')!;
  expect(doc.documentElement.lang).toBe('en');
  expect(keepDraft.checked).toBe(true);
  expect(undo.getAttribute('aria-disabled')).toBe('true');
  expect(redo.getAttribute('aria-disabled')).toBe('true');
  markdown.click();

  draft.value = 'Hello world.';
  draft.dispatchEvent(
    new browser.InputEvent('input', { inputType: 'insertText' }),
  );
  draft.setSelectionRange(0, 5);
  draft.dispatchEvent(new browser.Event('select'));
  bold.click();
  expect(draft.value).toBe('**Hello** world.');
  expect([draft.selectionStart, draft.selectionEnd]).toEqual([0, 9]);
  expect(bold.getAttribute('aria-pressed')).toBe('true');
  expect(undo.getAttribute('aria-disabled')).toBe('false');
  unicode.click();
  expect(draft.value).toBe('𝐇𝐞𝐥𝐥𝐨 world.');
  expect(unicode.getAttribute('aria-pressed')).toBe('true');
  expect(markdown.getAttribute('aria-pressed')).toBe('false');
  undo.click();
  expect(draft.value).toBe('**Hello** world.');
  expect(redo.getAttribute('aria-disabled')).toBe('false');
  redo.click();
  expect(draft.value).toBe('𝐇𝐞𝐥𝐥𝐨 world.');
  expect(storage.getItem(draftKey)).toContain('𝐇𝐞𝐥𝐥𝐨');
  expect(storage.getItem(draftKey)).toContain('**Hello**');

  keepDraft.checked = false;
  keepDraft.dispatchEvent(new browser.Event('change'));
  expect(storage.getItem(draftPreferenceKey)).toMatch(/^!/u);
  expect(storage.getItem(draftKey)).toBeNull();
  expect(draft.value).toBe('𝐇𝐞𝐥𝐥𝐨 world.');
  keepDraft.checked = true;
  keepDraft.dispatchEvent(new browser.Event('change'));
  const preference = storage.getItem(draftPreferenceKey);
  expect(preference).toMatch(/^[a-f0-9-]{36}$/u);
  expect(storage.getItem(draftKey + ':' + preference)).toContain('𝐇𝐞𝐥𝐥𝐨');
  expect(storage.getItem(draftKey)).toBeNull();
});

test('keeps composition intact and updates writing statistics and output length', async () => {
  const { doc, storage } = openEditor('de-DE');
  await import('../src/main.ts');
  const draft = doc.querySelector<HTMLTextAreaElement>('#editor')!;
  const destination = doc.querySelector<HTMLSelectElement>('#destination')!;
  const output = doc.querySelector<HTMLSelectElement>('#output')!;
  const language = doc.querySelector<HTMLSelectElement>('#language')!;
  const theme = doc.querySelector<HTMLSelectElement>('#theme')!;
  const limit = doc.querySelector<HTMLElement>('#limit')!;
  const source = doc.querySelector<HTMLAnchorElement>('#limit-source')!;
  expect(doc.documentElement.lang).toBe('de');
  expect(language.value).toBe('de');
  expect(draft.placeholder).toBe(localize('de', 'placeholder'));
  expect(doc.getElementById('average')?.textContent).toBe('—');
  expect(source.hidden).toBe(true);
  expect(limit.dataset.state).toBe('within');
  expect(limit.textContent).toContain('0');

  draft.dispatchEvent(new browser.CompositionEvent('compositionstart'));
  draft.value = 'Straße. Zwei Wörter.';
  draft.dispatchEvent(new browser.InputEvent('input', { isComposing: true }));
  vi.advanceTimersByTime(140);
  expect(doc.getElementById('words')?.textContent).toBe('0');
  expect(storage.getItem(draftKey)).toBeNull();
  draft.dispatchEvent(new browser.CompositionEvent('compositionend'));
  vi.advanceTimersByTime(139);
  expect(doc.getElementById('words')?.textContent).toBe('0');
  vi.advanceTimersByTime(1);
  expect(storage.getItem(draftKey)).toContain(draft.value);
  expect(doc.getElementById('words')?.textContent).toBe('3');
  expect(doc.getElementById('paragraphs')?.textContent).toBe('1');
  expect(doc.getElementById('average')?.textContent).toBe('1,5');
  expect(doc.getElementById('median')?.textContent).toBe('1,5');
  expect(doc.getElementById('characters')?.textContent).toBe('20');

  language.value = 'en';
  language.dispatchEvent(new browser.Event('change'));
  expect(doc.documentElement.lang).toBe('en');
  expect(doc.getElementById('median')?.textContent).toBe('1.5');
  theme.value = 'dark';
  theme.dispatchEvent(new browser.Event('change'));
  expect(doc.documentElement.dataset.theme).toBe('dark');
  destination.value = 'note';
  destination.dispatchEvent(new browser.Event('change'));
  expect(source.hidden).toBe(false);
  expect(source.target).toBe('_blank');
  expect(source.rel).toBe('noopener noreferrer');
  expect(source.href).toContain('/a563153');
  expect(limit.textContent).toContain('20 / 200');
  expect(limit.textContent).toContain('180');
  output.value = 'markdown';
  output.dispatchEvent(new browser.Event('change'));
  expect(limit.textContent).toContain('Markdown');

  for (const [length, state] of [
    [180, 'near'],
    [201, 'over'],
  ] as const) {
    draft.value = 'a'.repeat(length);
    draft.dispatchEvent(new browser.InputEvent('input'));
    vi.advanceTimersByTime(140);
    expect(limit.dataset.state).toBe(state);
  }
  expect(limit.textContent).toContain('1 over');
});

test('expands, dismisses, and reopens pointer hints without capturing touch', async () => {
  const { doc } = openEditor();
  await import('../src/main.ts');
  const tooltip = doc.querySelector<HTMLElement>('#tooltip')!;
  const bold = doc.querySelector<HTMLButtonElement>('[data-style=bold]')!;
  const italic = doc.querySelector<HTMLButtonElement>('[data-style=italic]')!;
  const point = (control: HTMLElement, type: string, pointerType = 'mouse') =>
    control.dispatchEvent(
      new browser.PointerEvent(type, { bubbles: true, pointerType }),
    );
  expect(tooltip.hidden).toBe(true);
  point(bold, 'pointerover', 'touch');
  expect(tooltip.hidden).toBe(true);
  point(bold, 'pointerover');
  const short = tooltip.textContent!;
  expect(short).toMatch(/bold/iu);
  expect(tooltip.hidden).toBe(false);
  expect(tooltip.dataset.side).toBe('bottom');
  expect(tooltip.style.left).toBe('8px');
  expect(tooltip.style.top).toBe('7px');
  expect(bold.getAttribute('aria-describedby')).toBe('tooltip');
  vi.advanceTimersByTime(3999);
  expect(tooltip.textContent).toBe(short);
  vi.advanceTimersByTime(1);
  expect(tooltip.textContent!.length).toBeGreaterThan(short.length);
  bold.dispatchEvent(
    new browser.KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }),
  );
  expect(tooltip.hidden).toBe(true);
  expect(bold.getAttribute('aria-describedby')).toBeNull();
  point(bold, 'pointerover');
  expect(tooltip.hidden).toBe(true);
  point(italic, 'pointermove');
  expect(tooltip.textContent).toMatch(/italic/iu);
  expect(italic.getAttribute('aria-describedby')).toBe('tooltip');
  point(italic, 'pointerout');
  expect(tooltip.hidden).toBe(true);
});

test('copies either format, exposes a manual fallback, and clears only after confirmation', async () => {
  const { doc, storage } = openEditor();
  await import('../src/main.ts');
  const draft = doc.querySelector<HTMLTextAreaElement>('#editor')!;
  const markdown = doc.querySelector<HTMLButtonElement>(
    '[data-mode=markdown]',
  )!;
  const output = doc.querySelector<HTMLSelectElement>('#output')!;
  const copy = doc.querySelector<HTMLButtonElement>('#copy')!;
  const clear = doc.querySelector<HTMLButtonElement>('#clear')!;
  const clipboard = doc.querySelector('#clipboard-dialog')!;
  const confirm = doc.querySelector('#clear-dialog')!;
  const status = doc.getElementById('hint')!;
  const writeText = vi
    .spyOn(browser.navigator.clipboard, 'writeText')
    .mockResolvedValue(undefined);
  markdown.click();

  draft.value = '**Hello** [docs](https://example.com)';
  draft.dispatchEvent(new browser.InputEvent('input'));
  output.value = 'markdown';
  output.dispatchEvent(new browser.Event('change'));
  copy.click();
  await Promise.resolve();
  expect(writeText).toHaveBeenLastCalledWith(draft.value);
  expect(status.textContent).toContain('Markdown');

  output.value = 'unicode';
  output.dispatchEvent(new browser.Event('change'));
  expect(status.classList.contains('warning')).toBe(true);
  expect(doc.getElementById('literal-notice')?.hasAttribute('hidden')).toBe(
    false,
  );
  writeText.mockRejectedValueOnce(new Error('Clipboard unavailable'));
  copy.click();
  await Promise.resolve();
  expect(clipboard.hasAttribute('open')).toBe(true);
  expect(doc.getElementById('manual-output')?.textContent).toBe(
    '𝐇𝐞𝐥𝐥𝐨 [docs](https://example.com)',
  );
  expect(storage.getItem(draftKey)).toContain('**Hello**');

  clear.click();
  expect(confirm.hasAttribute('open')).toBe(true);
  Reflect.set(confirm, 'returnValue', 'cancel');
  confirm.dispatchEvent(new browser.Event('close'));
  expect(draft.value).toBe('**Hello** [docs](https://example.com)');
  Reflect.set(confirm, 'returnValue', 'clear');
  confirm.dispatchEvent(new browser.Event('close'));
  expect(draft.value).toBe('');
  expect(storage.getItem(draftKey)).toBeNull();
  expect(status.textContent).toBe('');
});

test('applies keyboard shortcuts only to the intended editing commands', async () => {
  const { doc } = openEditor();
  await import('../src/main.ts');
  const draft = doc.querySelector<HTMLTextAreaElement>('#editor')!;
  const markdown = doc.querySelector<HTMLButtonElement>(
    '[data-mode=markdown]',
  )!;
  const bold = doc.querySelector<HTMLButtonElement>('[data-style=bold]')!;
  const keyboard = (
    key: string,
    init: ConstructorParameters<typeof browser.KeyboardEvent>[1] = {},
  ) =>
    draft.dispatchEvent(
      new browser.KeyboardEvent('keydown', { key, cancelable: true, ...init }),
    );
  const type = (data: string | undefined, inputType = 'insertText') =>
    draft.dispatchEvent(
      new browser.InputEvent('beforeinput', {
        cancelable: true,
        inputType,
        data,
      }),
    );
  markdown.click();
  expect(keyboard('b')).toBe(true);
  expect(keyboard('b', { ctrlKey: true, altKey: true })).toBe(true);
  expect(bold.getAttribute('aria-pressed')).toBe('false');
  expect(keyboard('B', { metaKey: true })).toBe(false);
  expect(bold.getAttribute('aria-pressed')).toBe('true');
  expect(type('Word')).toBe(false);
  expect(draft.value).toBe('**Word**');
  expect(type(undefined, 'insertLineBreak')).toBe(false);
  expect(draft.value).toContain('\n');
  expect(keyboard('b', { ctrlKey: true })).toBe(false);
  expect(bold.getAttribute('aria-pressed')).toBe('false');
  expect(type('x')).toBe(true);
  expect(keyboard('z', { ctrlKey: true })).toBe(false);
  expect(draft.value).toBe('**Word**');
  expect(keyboard('Z', { ctrlKey: true, shiftKey: true })).toBe(false);
  expect(draft.value).toContain('\n');
  expect(type(undefined, 'historyUndo')).toBe(false);
  expect(draft.value).toBe('**Word**');
  expect(type(undefined, 'historyUndo')).toBe(false);
  expect(draft.value).toBe('');
  expect(type(undefined, 'historyRedo')).toBe(false);
  expect(draft.value).toBe('**Word**');
});
