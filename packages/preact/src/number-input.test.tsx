import '@beastui/css/beastui.css';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Field } from './field';
import { NumberInput, type NumberInputProps } from './number-input';

const root = document.body.appendChild(document.createElement('div'));
afterEach(() => render(null, root));

/** A NumberInput that keeps its own value, and reports every change. */
function Live({ start = 5, spy, ...props }: Partial<NumberInputProps> & { start?: number | null; spy?: (v: number | null) => void }) {
  const [value, setValue] = useState<number | null>(start);
  return (
    <Field label="Copies">
      <NumberInput
        {...props}
        value={value}
        onChange={(v) => {
          setValue(v);
          spy?.(v);
        }}
      />
    </Field>
  );
}

const box = () => root.querySelector<HTMLInputElement>('input')!;

describe('NumberInput', () => {
  it('is a text box with a numeric keypad, named by its field, and no spin button role', () => {
    render(<Live min={1} />, root);
    const input = page.getByRole('textbox', { name: 'Copies' });
    expect(input.element()).toHaveAttribute('inputmode', 'numeric');
    expect(input.element()).toHaveValue('5');
  });

  it('steps with the arrow keys, ten steps with Shift and Page keys, and goes to the bounds with Home and End', async () => {
    render(<Live min={0} max={50} />, root);
    box().focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(box()).toHaveValue('6');
    await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}');
    expect(box()).toHaveValue('16');
    await userEvent.keyboard('{PageDown}');
    expect(box()).toHaveValue('6');
    await userEvent.keyboard('{End}');
    expect(box()).toHaveValue('50');
    await userEvent.keyboard('{ArrowUp}');
    expect(box()).toHaveValue('50');
    await userEvent.keyboard('{Home}');
    expect(box()).toHaveValue('0');
  });

  it('steps with the buttons, which stay out of the tab order and close at a bound', async () => {
    render(<Live max={6} />, root);
    const up = page.getByRole('button', { name: 'Increase' });
    expect(up.element()).toHaveAttribute('tabindex', '-1');
    await userEvent.click(up);
    expect(box()).toHaveValue('6');
    expect(up.element()).toBeDisabled();
    await userEvent.click(page.getByRole('button', { name: 'Decrease' }));
    expect(box()).toHaveValue('5');
  });

  it('repeats while a button is held', async () => {
    render(<Live start={0} />, root);
    const up = root.querySelector<HTMLButtonElement>('[data-step="up"]')!;
    up.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse' }));
    await new Promise((r) => setTimeout(r, 700));
    up.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    const held = Number(box().value);
    expect(held).toBeGreaterThan(3);
    await new Promise((r) => setTimeout(r, 200));
    expect(Number(box().value)).toBe(held);
  });

  it('lets any number through while typing, and clamps it on blur', async () => {
    const spy = vi.fn();
    render(<Live min={1} max={20} spy={spy} />, root);
    await userEvent.clear(page.getByRole('textbox'));
    await userEvent.type(page.getByRole('textbox'), '99');
    expect(spy).toHaveBeenLastCalledWith(99);
    box().blur();
    await expect.poll(() => box().value).toBe('20');
    expect(spy).toHaveBeenLastCalledWith(20);
  });

  it('brings back the last value when the text is not a number', async () => {
    render(<Live />, root);
    box().select();
    await userEvent.keyboard('abc');
    box().blur();
    await expect.poll(() => box().value).toBe('5');
  });

  it('keeps the decimals of its step and takes a comma as the decimal mark', async () => {
    const spy = vi.fn();
    render(<Live start={0.1} step={0.1} spy={spy} />, root);
    box().focus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(spy).toHaveBeenLastCalledWith(0.3);
    await userEvent.clear(page.getByRole('textbox'));
    await userEvent.type(page.getByRole('textbox'), '1,5');
    expect(spy).toHaveBeenLastCalledWith(1.5);
  });

  it('starts an empty box from its minimum', async () => {
    render(<Live start={null} min={10} />, root);
    box().focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(box()).toHaveValue('10');
  });

  it('reads its unit after the label, and posts its number under its name', () => {
    render(<Live unit="MB" name="limit" />, root);
    const input = box();
    expect(document.getElementById(input.getAttribute('aria-describedby')!.split(' ')[0]!)).toHaveTextContent('MB');
    expect(root.querySelector<HTMLInputElement>('input[type="hidden"]')).toHaveAttribute('name', 'limit');
  });
});
