/**
 * RadioGroup: one choice out of a few, all visible, in a form.
 * Native radios sharing one name (made here with useId): the browser gives one tab stop, the
 * arrow keys and "2 of 3". A <fieldset> named by its <legend> names the group (MDN, <fieldset>);
 * `disabled` on it turns every option off at once.
 *
 * Radio group or segmented control? Both pick one of a few. The segmented control is a compact
 * switch of view or mode, applied at once; the radio group sits in a form, can carry longer
 * labels and waits for Save.
 */
import type { ComponentChildren, HTMLAttributes, JSX } from 'preact';
import { useId } from 'preact/hooks';
import { cx } from './cx';

export type RadioOption<T extends string> = {
  value: T;
  /** What the option says. It may wrap; the circle stays on the first line. */
  label: ComponentChildren;
  disabled?: boolean;
};

/** Passed through to the fieldset: id, data-*, aria-*. */
type RadioGroupNative = Omit<
  HTMLAttributes<HTMLFieldSetElement>,
  'class' | 'className' | 'role' | 'children' | 'onChange' | 'disabled' | 'name' | 'label' | 'aria-invalid'
>;

export type RadioGroupProps<T extends string> = RadioGroupNative & {
  /** What is chosen. Visible, as the group's legend. */
  label: ComponentChildren;
  /** Help that stays under the options. */
  hint?: ComponentChildren;
  /** What is wrong with the choice. Its presence marks the group invalid. */
  error?: ComponentChildren;
  options: readonly RadioOption<T>[];
  /** The chosen value; none is chosen while it matches no option. */
  value: T | undefined;
  onChange: (value: T) => void;
  /** `vertical` by default; `horizontal` for two or three short options. */
  orientation?: 'vertical' | 'horizontal';
  /** Turns the whole group off. */
  disabled?: boolean;
  /** The form field name. A unique one is made when omitted. */
  name?: string;
  /** Extra classes, after `b-radio-group`. */
  class?: string;
};

export function RadioGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  orientation = 'vertical',
  disabled,
  name,
  class: extraClass,
  hint,
  error,
  'aria-describedby': describedBy,
  ...rest
}: RadioGroupProps<T>): JSX.Element {
  const ownName = useId();
  const hintId = hint ? `${ownName}-hint` : undefined;
  const errorId = error ? `${ownName}-error` : undefined;
  return (
    <fieldset
      {...rest}
      // A plain group can't be invalid; a radiogroup can (WAI-ARIA, aria-invalid).
      role={error ? 'radiogroup' : undefined}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={cx(hintId, errorId, describedBy as string | undefined)}
      class={cx('b-radio-group', extraClass)}
      data-orientation={orientation === 'horizontal' ? 'horizontal' : undefined}
      disabled={disabled}
    >
      <legend class="b-field-label">{label}</legend>
      {options.map((option) => (
        <label key={option.value} class="b-choice">
          <input
            class="b-radio"
            type="radio"
            name={name ?? ownName}
            value={option.value}
            checked={option.value === value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
      {hint && (
        <p class="b-field-hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p class="b-field-error" id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
