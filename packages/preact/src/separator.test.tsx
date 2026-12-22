import '@beastui/css/beastui.css';
import { render } from 'preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Separator } from './separator';

const root = document.body.appendChild(document.createElement('div'));
afterEach(() => render(null, root));

const get = (name: string): HTMLElement => root.querySelector<HTMLElement>(`[data-test-separator="${name}"]`)!;

describe('Separator', () => {
  it('is an <hr>, with a dot variant', () => {
    render(
      <>
        <Separator data-test-separator="line" />
        <Separator data-test-separator="dot" variant="dot" />
      </>,
      root,
    );
    expect(get('line').tagName).toBe('HR');
    expect(get('line').dataset.variant).toBeUndefined();
    expect(get('dot').dataset.variant).toBe('dot');
    expect(getComputedStyle(get('dot')).inlineSize).toBe('6px');
  });

  it('with a label, keeps it readable: no separator role', () => {
    render(<Separator data-test-separator="label">Today</Separator>, root);
    const el = get('label');
    expect(el.tagName).toBe('DIV');
    expect(el.textContent).toBe('Today');
    expect(el.hasAttribute('role')).toBe(false);
    expect(el.hasAttribute('aria-hidden')).toBe(false);
  });

  it('draws a plain line when the label is false', () => {
    render(<Separator data-test-separator="none">{false}</Separator>, root);
    expect(get('none').tagName).toBe('HR');
  });

  it('vertical is hidden from readers, as tall as its row and at least 20px', () => {
    render(
      <>
        <div style={{ display: 'flex', alignItems: 'center', height: '48px' }}>
          <Separator data-test-separator="tall" orientation="vertical" />
        </div>
        <div style={{ display: 'flex' }}>
          <Separator data-test-separator="short" orientation="vertical" />
        </div>
      </>,
      root,
    );
    expect(get('tall').getAttribute('aria-hidden')).toBe('true');
    expect(get('tall').getBoundingClientRect().height).toBe(48);
    expect(get('short').getBoundingClientRect().height).toBe(20);
  });
});
