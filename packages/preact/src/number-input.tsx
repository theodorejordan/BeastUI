/**
 * NumberInput: a number to type, with − and + to step it.
 * The look lives in @beastui/css (components/number.css, on field.css's box).
 *
 * A text input with a numeric keypad, not <input type="number"> (GOV.UK's research, React Aria,
 * Mantine and Ark do the same), so this component does what the browser would have:
 * - Up / Down step by `step`; Shift + arrow and Page Up / Down by ten steps; Home / End go to
 *   `min` / `max` when there is one (APG, spinbutton pattern: focus stays in the text box).
 * - While typing, any number goes through; on blur it is clamped into the range and written
 *   back in the reader's locale (Mantine's and Ark's default). A text that is not a number
 *   comes back to the last value.
 * - The buttons step once on a press and repeat while held (400ms, then every 60ms: React
 *   Aria's timing). They are out of the tab order and don't take the focus (Carbon: one tab
 *   stop), but a screen reader finds them, named, and can press them.
 * - The wheel does nothing: changing a value by scrolling the page is the accident GOV.UK saw.
 *
 * Inside a <Field>, it takes the field's ids like Input does.
 */
import type { InputHTMLAttributes, JSX } from 'preact';
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { FieldContext } from './field';
import { cx } from './cx';

type NativeProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'class' | 'className' | 'type' | 'role' | 'list' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step' | 'inputMode'
>;

export type NumberInputProps = NativeProps & {
  /** The number, or null when the box is empty. The component is controlled. */
  value: number | null;
  /** Every number typed or stepped to. While typing it may be out of range; on blur it is not. */
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  /** How much a press, or an arrow key, adds. Its decimals are the value's decimals. Default 1. */
  step?: number;
  /** A unit shown inside the box, after the value: "MB", "copies". Read after the label. */
  unit?: string;
  /** The buttons' names, for a screen reader. */
  incrementLabel?: string;
  decrementLabel?: string;
  /** Extra classes, on the box (`b-input b-number`). */
  class?: string;
  className?: string;
};

const FIRST_REPEAT = 400;
const REPEAT = 60;

/** The decimals of a step: 0.05 → 2. */
const decimalsOf = (step: number): number => {
  const text = String(step);
  const exponent = text.match(/e-(\d+)$/);
  if (exponent) return Number(exponent[1]);
  return text.includes('.') ? text.split('.')[1]!.length : 0;
};

export function NumberInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  incrementLabel = 'Increase',
  decrementLabel = 'Decrease',
  id,
  name,
  disabled,
  readOnly,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  class: extraClass,
  className,
  onKeyDown,
  onBlur,
  ...rest
}: NumberInputProps): JSX.Element {
  const field = useContext(FieldContext);
  const ownId = useId();
  const inputId = id ?? field?.id ?? ownId;
  const unitId = unit ? `${inputId}-unit` : undefined;
  const decimals = decimalsOf(step);

  // The reader's way of writing numbers (1,5 in French), with no thousands separator: a
  // separator in a box you edit gets in the way of the caret.
  const { format, parse } = useMemo(() => {
    const formatter = new Intl.NumberFormat(undefined, { useGrouping: false, maximumFractionDigits: 20 });
    const point = formatter.formatToParts(1.5).find((part) => part.type === 'decimal')?.value ?? '.';
    return {
      format: (n: number | null): string => (n === null ? '' : formatter.format(n)),
      /** A number, null for an empty box, undefined for a text that is not a number. Both
       * the comma and the point are taken as the decimal mark. */
      parse: (text: string): number | null | undefined => {
        const clean = text.trim().replace(/\s/g, '').replace(point, '.').replace(',', '.').replace('−', '-');
        if (clean === '') return null;
        if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(clean)) return undefined;
        return Number(clean);
      },
    };
  }, []);

  const [text, setText] = useState(() => format(value));
  const input = useRef<HTMLInputElement>(null);
  // The latest value, for a held button: it steps faster than the app re-renders.
  const current = useRef(value);
  current.current = value;

  // A value set by the app (not typed here) replaces the text. A text that already means the
  // value ("1.50" for 1.5) is left alone, so typing is never rewritten under the caret.
  useLayoutEffect(() => {
    if (parse(text) !== value) setText(format(value));
  }, [value]);

  const clamp = (n: number): number => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const round = (n: number): number => Number(n.toFixed(decimals));

  const commit = (n: number): void => {
    current.current = n;
    setText(format(n));
    onChange(n);
  };

  const stepBy = (steps: number): void => {
    if (disabled || readOnly) return;
    const typed = parse(text);
    const base = current.current ?? (typeof typed === 'number' ? typed : null);
    // From an empty box, the first step lands on the bound it comes from, or 0.
    if (base === null) {
      commit(clamp(steps > 0 ? (min ?? 0) : (max ?? 0)));
      return;
    }
    commit(clamp(round(base + steps * step)));
  };

  const handleKey = (event: KeyboardEvent): void => {
    onKeyDown?.(event as Parameters<NonNullable<typeof onKeyDown>>[0]);
    if (event.defaultPrevented) return;
    const big = event.shiftKey ? 10 : 1;
    const moves: Record<string, () => void> = {
      ArrowUp: () => stepBy(big),
      ArrowDown: () => stepBy(-big),
      PageUp: () => stepBy(10),
      PageDown: () => stepBy(-10),
      ...(min !== undefined && { Home: () => commit(min) }),
      ...(max !== undefined && { End: () => commit(max) }),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    move();
  };

  const handleInput = (event: Event): void => {
    const raw = (event.currentTarget as HTMLInputElement).value;
    setText(raw);
    const n = parse(raw);
    if (n === undefined) return;
    current.current = n;
    onChange(n);
  };

  const handleBlur = (event: FocusEvent): void => {
    onBlur?.(event as Parameters<NonNullable<typeof onBlur>>[0]);
    const n = parse(text);
    if (n === undefined) {
      setText(format(value));
      return;
    }
    if (n === null) {
      setText('');
      return;
    }
    const fixed = clamp(n);
    setText(format(fixed));
    if (fixed !== value) onChange(fixed);
  };

  // Hold to repeat.
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pressed = useRef(false);
  const stop = (): void => clearTimeout(timer.current);
  useEffect(() => stop, []);

  const atMax = max !== undefined && value !== null && value >= max;
  const atMin = min !== undefined && value !== null && value <= min;

  const button = (direction: 1 | -1): JSX.Element => {
    const closed = disabled || readOnly || (direction > 0 ? atMax : atMin);
    const repeat = (): void => {
      stepBy(direction);
      const now = current.current;
      if (now !== null && ((direction > 0 && max !== undefined && now >= max) || (direction < 0 && min !== undefined && now <= min))) return;
      timer.current = setTimeout(repeat, REPEAT);
    };
    return (
      <button
        type="button"
        class="b-number__step"
        data-step={direction > 0 ? 'up' : 'down'}
        tabIndex={-1}
        aria-label={direction > 0 ? incrementLabel : decrementLabel}
        aria-controls={inputId}
        disabled={closed}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          // The focus stays where it is: in the box if it was there, and a phone's keyboard
          // doesn't open for a tap on +.
          event.preventDefault();
          if (event.pointerType === 'mouse') input.current?.focus();
          pressed.current = true;
          stepBy(direction);
          stop();
          timer.current = setTimeout(repeat, FIRST_REPEAT);
        }}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        // A press without a pointer (a screen reader, a voice command) arrives as a click alone.
        onClick={() => {
          if (pressed.current) pressed.current = false;
          else stepBy(direction);
        }}
      />
    );
  };

  // A disabled button gets no pointerup: stop repeating when a bound closes it.
  useEffect(() => {
    if (atMax || atMin) stop();
  }, [atMax, atMin]);

  // A phone's number pads have no minus key (React Aria): a range that goes below 0 gets the
  // full keyboard. Then the decimal pad for decimals, the digit pad for whole numbers.
  const keypad = min === undefined || min < 0 ? 'text' : decimals > 0 ? 'decimal' : 'numeric';

  return (
    <span class={cx('b-input', 'b-number', extraClass, className)}>
      <input
        {...rest}
        ref={input}
        id={inputId}
        type="text"
        inputMode={keypad}
        autoComplete="off"
        autoCorrect="off"
        spellcheck={false}
        value={text}
        disabled={disabled}
        readOnly={readOnly}
        aria-describedby={cx(unitId, field?.describedBy, describedBy as string | undefined)}
        aria-invalid={field?.invalid ? 'true' : invalid}
        onInput={handleInput}
        onKeyDown={handleKey}
        onBlur={handleBlur}
      />
      {unit && (
        <span class="b-input__unit" id={unitId}>
          {unit}
        </span>
      )}
      <span class="b-number__steps">
        {button(-1)}
        {button(1)}
      </span>
      {name && <input type="hidden" name={name} value={value ?? ''} />}
    </span>
  );
}
