/**
 * Slider: a value picked along a range. The look lives in @beastui/css (components/slider.css).
 *
 * A native <input type="range">: the arrow keys, Page Up / Down, Home / End, the form value and
 * the "slider" role are the browser's (APG, slider pattern). This component adds:
 * - the label row, with the value written at its end (an <output> for the input),
 * - `format`, which writes that value and gives it to a screen reader too (aria-valuetext:
 *   "80%" rather than "80"),
 * - Shift + arrow and Page Up / Down = ten steps (Radix, Ark; the browsers' own Page step
 *   varies),
 * - --b-slider-value, the share of the range the CSS fills up to.
 * A click anywhere on the track moves the thumb there: the way to set it without dragging
 * (WCAG 2.5.7).
 */
import type { ComponentChildren, InputHTMLAttributes, JSX } from 'preact';
import { useId } from 'preact/hooks';
import { join } from './field';

type NativeProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'class' | 'className' | 'type' | 'role' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step' | 'children' | 'label'
>;

export type SliderProps = NativeProps & {
  value: number;
  /** Every value the thumb passes, while dragging too. */
  onChange: (value: number) => void;
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** Default 1. */
  step?: number;
  /** What the value sets. Without it, aria-label is required. */
  label?: ComponentChildren;
  /** The value as written at the end of the label row and said by a screen reader. */
  format?: (value: number) => string;
  /** Write the value at the end of the label row. Default true when there is a label. */
  showValue?: boolean;
  /** Help under the slider: what the ends mean. */
  hint?: ComponentChildren;
  /** Extra classes, on the field (or the slider when there is no label). */
  class?: string;
  className?: string;
};

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  format = String,
  showValue = true,
  hint,
  id,
  style,
  onKeyDown,
  'aria-describedby': describedBy,
  class: extraClass,
  className,
  ...rest
}: SliderProps): JSX.Element {
  const ownId = useId();
  const inputId = id ?? ownId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const span = max - min;
  const share = span > 0 ? (Math.min(max, Math.max(min, value)) - min) / span : 0;
  const vars = { '--b-slider-value': String(share) };

  const slider = (
    <input
      {...rest}
      type="range"
      id={inputId}
      class={label ? 'b-slider' : join('b-slider', extraClass, className)}
      min={min}
      max={max}
      step={step}
      value={value}
      style={{ ...(typeof style === 'object' ? style : {}), ...vars }}
      aria-valuetext={format === String ? undefined : format(value)}
      aria-describedby={join(hintId, describedBy as string | undefined)}
      onInput={(event) => onChange(Number(event.currentTarget.value))}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const page = { PageUp: 1, PageDown: -1 }[event.key];
        const way = page ?? (event.shiftKey ? { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key] : undefined);
        if (!way) return;
        event.preventDefault();
        // Right means "less" right to left, as the browser does for the plain arrows.
        const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
        const sign = rtl && (event.key === 'ArrowRight' || event.key === 'ArrowLeft') ? -way : way;
        const next = Math.min(max, Math.max(min, value + sign * step * 10));
        if (next !== value) onChange(Number(next.toFixed(10)));
      }}
    />
  );

  if (!label) return slider;
  return (
    <div class={join('b-field', extraClass, className)}>
      <div class="b-field__head">
        <label class="b-field__label" for={inputId}>
          {label}
        </label>
        {showValue && (
          <output class="b-field__value" for={inputId} aria-hidden="true">
            {format(value)}
          </output>
        )}
      </div>
      {slider}
      {hint && (
        <p class="b-field__hint" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
}
