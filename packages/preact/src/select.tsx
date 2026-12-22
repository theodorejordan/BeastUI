/**
 * Select: a native <select> in BeastUI's frame, to pick one value in a form.
 * The browser keeps the keys, the value and the announcement. In a Field, it takes the label,
 * hint and error wiring, like Input. The open list is drawn as the menu where the browser lets
 * CSS draw it (appearance: base-select, Chrome and Edge 135+); elsewhere it is the system's.
 *
 * Select or Menu? A select holds a value the form sends; a menu runs an action.
 */
import type { ComponentChildren, JSX, SelectHTMLAttributes } from 'preact';
import { useFieldControl } from './field';
import { cx } from './cx';

export type SelectOption<T extends string> = {
  value: T;
  /** Plain text: a native option shows text only. */
  label: string;
  disabled?: boolean;
};

export type SelectGroup<T extends string> = {
  /** The group's name, shown above its options. */
  label: string;
  options: readonly SelectOption<T>[];
};

type NativeProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'class' | 'className' | 'role' | 'value' | 'onChange' | 'children' | 'multiple' | 'size'
>;

export type SelectProps<T extends string> = NativeProps & {
  /** Options, or groups of options. */
  options: readonly (SelectOption<T> | SelectGroup<T>)[];
  /** The chosen value. Empty (`''`) shows the placeholder. */
  value: T | '';
  onChange: (value: T) => void;
  /** Shown in the box while nothing is chosen ("Choose a format"). Never in the open list. */
  placeholder?: string;
  /** Extra classes, on the frame (`b-select`). */
  class?: string;
  /** Not used: options come from `options`. */
  children?: ComponentChildren;
};

export function Select<T extends string>({
  options,
  value,
  onChange,
  placeholder,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  class: extraClass,
  ...rest
}: SelectProps<T>): JSX.Element {
  const control = useFieldControl({ id, describedBy: describedBy as string | undefined, invalid });
  const renderOption = (option: SelectOption<T>): JSX.Element => (
    <option key={option.value} value={option.value} disabled={option.disabled}>
      {option.label}
    </option>
  );
  return (
    <span class={cx('b-select', extraClass)}>
      <select
        {...rest}
        id={control.id}
        value={value}
        aria-describedby={control.describe()}
        aria-invalid={control.invalid}
        onChange={(event) => onChange(event.currentTarget.value as T)}
      >
        {placeholder !== undefined && (
          <option value="" disabled hidden>
            {placeholder}
          </option>
        )}
        {options.map((entry) =>
          'options' in entry ? (
            <optgroup key={`group-${entry.label}`} label={entry.label}>
              {entry.options.map(renderOption)}
            </optgroup>
          ) : (
            renderOption(entry)
          ),
        )}
      </select>
    </span>
  );
}
