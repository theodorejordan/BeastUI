/*
 * The accent and the control typeface are an app's to set (docs, Theming). By default they are the
 * ink and the interface typeface, so an app that sets nothing sees no change.
 */
import '../src/beastui.css';
import { afterEach, describe, expect, it } from 'vitest';

const INK = 'rgb(27, 27, 31)';
const ACCENT = 'rgb(196, 38, 58)';
const ON_ACCENT = 'rgb(246, 236, 214)';

const MARKUP = `
  <button class="b-btn" data-variant="primary">Save</button>
  <input class="b-checkbox" type="checkbox" checked />
  <input class="b-radio" type="radio" checked />
  <input class="b-switch" type="checkbox" role="switch" checked />
  <div class="b-seg"><label><input type="radio" name="s" checked /><span>One</span></label></div>
  <div class="b-tabs"><button class="b-tab" aria-selected="true">Tab</button></div>
  <input class="b-input" />
  <h2 class="b-modal-title">Title</h2>`;

const root = document.documentElement;
const added = document.createElement('style');

function show(css = ''): void {
  root.dataset.mode = 'light';
  // No transition: the colours are read at once.
  added.textContent = `* { transition: none !important; } ${css}`;
  document.head.append(added);
  document.body.innerHTML = MARKUP;
}

const style = (selector: string, pseudo?: string): CSSStyleDeclaration =>
  getComputedStyle(document.querySelector(selector)!, pseudo);

afterEach(() => {
  added.remove();
  document.body.innerHTML = '';
  delete root.dataset.mode;
});

const FILLED = ['.b-btn', '.b-checkbox', '.b-radio', '.b-switch'];
const CONTROLS = ['.b-btn', '.b-seg > label', '.b-tab', '.b-input'];

describe('accent', () => {
  it.each(FILLED)('%s is filled with ink by default', (selector) => {
    show();
    expect(style(selector).backgroundColor).toBe(INK);
  });

  it.each(FILLED)('%s takes the accent an app sets', (selector) => {
    show(`:root { --b-color-accent: ${ACCENT}; --b-color-on-accent: ${ON_ACCENT}; }`);
    expect(style(selector).backgroundColor).toBe(ACCENT);
    const mark = selector === '.b-btn' ? style(selector).color : style(selector, '::before').backgroundColor;
    expect(mark).toBe(ON_ACCENT);
  });
});

describe('segmented control', () => {
  it('has no fill by default, and takes one', () => {
    show();
    expect(style('.b-seg > label').backgroundColor).toBe('rgba(0, 0, 0, 0)');
    show(`.b-seg { --b-seg-fill: ${ACCENT}; --b-seg-fg: ${ON_ACCENT}; }`);
    expect(style('.b-seg > label').backgroundColor).toBe(ACCENT);
    expect(style('.b-seg > label').color).toBe(ON_ACCENT);
  });
});

describe('typefaces', () => {
  it('are the interface typeface by default', () => {
    show();
    for (const selector of [...CONTROLS, '.b-modal-title']) expect(style(selector).fontFamily).toContain('Inter Tight');
  });

  it('are set apart for controls and for titles', () => {
    show(`:root { --b-font-family-control: monospace; --b-font-family-title: serif; }`);
    for (const selector of CONTROLS) expect(style(selector).fontFamily).toBe('monospace');
    expect(style('.b-modal-title').fontFamily).toBe('serif');
  });
});
