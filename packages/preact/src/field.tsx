/**
 * Field and Input: a labelled control with an optional hint and error.
 * The look lives in @beastui/css (components/field.css); these components only do the wiring a
 * screen reader needs and that is easy to get wrong by hand:
 * - the label points at the input (`for` / `id`),
 * - the input points at its unit, hint and error (`aria-describedby`), read after the label,
 * - an error marks the input invalid (`aria-invalid`).
 *
 * Field shares its ids with the Input inside it through a context, so the app writes
 * <Field label="…"><Input /></Field> and never handles an id.
 */
import { createContext, type ComponentChildren, type Context, type HTMLAttributes, type InputHTMLAttributes, type JSX, type TextareaHTMLAttributes } from 'preact';
import { useContext, useId } from 'preact/hooks';
import { cx } from './cx';

/** labelId: for a control whose name must also carry its value (MultiSelect's button). */
type FieldWiring = { id: string; labelId: string; describedBy: string | undefined; invalid: boolean };

/** Shared with Select and Textarea: any control in a Field takes its ids from here. */
export const FieldContext: Context<FieldWiring | null> = createContext<FieldWiring | null>(null);

type Invalid = InputHTMLAttributes<HTMLInputElement>['aria-invalid'];

/**
 * What a control takes from the Field around it, if any: its id, its description (the hint and
 * the error), and its invalid state. `describe` puts the control's own ids first (a unit), then
 * the Field's, then the ones the caller passed. The id: the caller's, else the Field's, else
 * `fallbackId`, else one made here.
 */
export function useFieldControl(own: { id?: InputHTMLAttributes<HTMLInputElement>['id']; fallbackId?: string; describedBy?: string; invalid?: Invalid }): {
  id: string;
  invalid: Invalid;
  describe: (...before: (string | undefined)[]) => string | undefined;
} {
  const field = useContext(FieldContext);
  const auto = useId();
  return {
    id: (own.id as string | undefined) ?? field?.id ?? own.fallbackId ?? auto,
    invalid: field?.invalid ? 'true' : own.invalid,
    describe: (...before) => cx(...before, field?.describedBy, own.describedBy),
  };
}

/** Passed through to the field's box: id, data-*, aria-*. */
export type FieldProps = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'className' | 'children' | 'label'> & {
  /** What to enter. Visible: a placeholder is not a label (it goes away as you type). */
  label: ComponentChildren;
  /** Help that stays under the control: a range, a format, an example. */
  hint?: ComponentChildren;
  /** What is wrong with the value. Its presence marks the input invalid. */
  error?: ComponentChildren;
  /** The control, usually one <Input />. */
  children: ComponentChildren;
  /** Extra classes, after `b-field`. */
  class?: string;
};

export function Field({ label, hint, error, children, class: extraClass, ...rest }: FieldProps): JSX.Element {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const wiring: FieldWiring = { id, labelId: `${id}-label`, describedBy: cx(hintId, errorId), invalid: Boolean(error) };

  return (
    <div {...rest} class={cx('b-field', extraClass)}>
      <label class="b-field-label" id={`${id}-label`} for={id}>
        {label}
      </label>
      <FieldContext.Provider value={wiring}>{children}</FieldContext.Provider>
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
    </div>
  );
}

type NativeInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'class' | 'className' | 'role' | 'type'>;

/** The types that are a box you type into. A checkbox is <Checkbox />. */
export type InputType = 'text' | 'number' | 'email' | 'password' | 'search' | 'tel' | 'url';

export type InputProps = NativeInputProps & {
  /** `text` by default. */
  type?: InputType;
  /** A unit shown inside the box, after the value: "MB", "kHz". Read after the label. */
  unit?: string;
  /** Extra classes, on the box (`b-input`). */
  class?: string;
};

export function Input({
  unit,
  id,
  type = 'text',
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  class: extraClass,
  ...rest
}: InputProps): JSX.Element {
  const control = useFieldControl({ id, describedBy: describedBy as string | undefined, invalid });
  const inputId = control.id;
  const unitId = unit ? `${inputId}-unit` : undefined;
  const boxClass = cx('b-input', extraClass);

  const input = (
    <input
      {...rest}
      // Each InputType is valid; TypeScript just can't match a union value to Preact's per-type
      // union of <input> props, so it is narrowed to one member.
      type={type as 'text'}
      id={inputId}
      class={unit ? undefined : boxClass}
      aria-describedby={control.describe(unitId)}
      aria-invalid={control.invalid}
    />
  );

  if (!unit) return input;
  return (
    <span class={boxClass}>
      {input}
      <span class="b-input-unit" id={unitId}>
        {unit}
      </span>
    </span>
  );
}

type NativeTextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'class' | 'className' | 'role'>;

export type TextareaProps = NativeTextareaProps & {
  /** Extra classes, after `b-input`. */
  class?: string;
};

/** A longer text: the input's box, three lines high, growing with its text (where supported). */
export function Textarea({
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  class: extraClass,
  ...rest
}: TextareaProps): JSX.Element {
  const control = useFieldControl({ id, describedBy: describedBy as string | undefined, invalid });
  return (
    <textarea
      {...rest}
      id={control.id}
      class={cx('b-input', extraClass)}
      aria-describedby={control.describe()}
      aria-invalid={control.invalid}
    />
  );
}
