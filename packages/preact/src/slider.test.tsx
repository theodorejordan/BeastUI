import '@beastui/css/beastui.css';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Slider, type SliderProps } from './slider';

const root = document.body.appendChild(document.createElement('div'));
afterEach(() => render(null, root));

function Live(props: Partial<SliderProps>) {
  const [value, setValue] = useState(40);
  return <Slider label="Quality" {...props} value={value} onChange={setValue} />;
}

const range = () => root.querySelector<HTMLInputElement>('input')!;

describe('Slider', () => {
  it('is a native slider named by its label, its value written in the label row', () => {
    render(<Live format={(v) => `${v}%`} />, root);
    const slider = page.getByRole('slider', { name: 'Quality' });
    expect(slider.element()).toHaveAttribute('aria-valuetext', '40%');
    expect(root.querySelector('output')).toHaveTextContent('40%');
  });

  it('steps with the arrow keys, and ten steps with Shift or the Page keys', async () => {
    render(<Live />, root);
    range().focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(range()).toHaveValue('41');
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expect(range()).toHaveValue('51');
    await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}');
    expect(range()).toHaveValue('41');
    await userEvent.keyboard('{PageUp}');
    expect(range()).toHaveValue('51');
  });

  it('gives the CSS the share of the range to fill', () => {
    render(<Live min={0} max={80} step={10} />, root);
    expect(range().style.getPropertyValue('--b-slider-value')).toBe('0.5');
  });

  it('stands alone with an aria-label', () => {
    render(<Slider aria-label="Volume" value={3} max={10} onChange={() => {}} />, root);
    expect(page.getByRole('slider', { name: 'Volume' }).element()).toHaveClass('b-slider');
  });
});
