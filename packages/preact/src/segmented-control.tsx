/**
 * SegmentedControl: pick one of 2–5 options, side by side.
 * The look lives in @beastui/css (components/segmented.css). This file renders the native radios
 * of that contract and places the sliding outline (the thumb) under the picked option.
 */
import type { ComponentChildren, HTMLAttributes, JSX } from 'preact';
import { useId, useLayoutEffect, useRef } from 'preact/hooks';
import { cx } from './cx';

export type SegmentedOption<T extends string> = {
  value: T;
  /** What the option shows. Text, or an icon with text. */
  label: ComponentChildren;
  disabled?: boolean;
};

/** Passed through to the group's box: id, data-*, aria-*. */
type SegmentedNative = Omit<
  HTMLAttributes<HTMLDivElement>,
  'class' | 'className' | 'role' | 'children' | 'onChange' | 'label' | 'aria-label' | 'size' | 'name'
>;

export type SegmentedControlProps<T extends string> = SegmentedNative & {
  /** The group's name for a screen reader ("Sort", "Theme"). Required: the options alone don't
   *  say what is being chosen. */
  label: string;
  options: readonly SegmentedOption<T>[];
  /** The picked option. The control is controlled: it shows `value`, and reports clicks and
   *  arrow keys through `onChange`. */
  value: T;
  onChange: (value: T) => void;
  /** `small` fits a list header or a toolbar line: one size step under a button. */
  size?: 'default' | 'small';
  /** The radios' form name. A unique one is generated when left out. */
  name?: string;
  /** Extra classes, after `b-seg`. */
  class?: string;
};

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  name,
  size = 'default',
  class: extraClass,
  ...rest
}: SegmentedControlProps<T>): JSX.Element {
  const generated = useId();
  const root = useRef<HTMLDivElement>(null);
  // Set by a click or an arrow key, read by the next placement: only the user's own pick slides.
  const picked = useRef(false);

  // Measure the picked option and move the thumb there. Again when the control resizes: fonts
  // loading, a theme with another control size, a label that changes.
  // The thumb slides only when the user picks. When the app sets the value (a saved choice read
  // after the first render) or the size changes, it jumps: a slide would show a pick nobody made.
  useLayoutEffect(() => {
    const group = root.current;
    if (!group) return;
    const place = (slide: boolean): void => {
      const option = group.querySelector<HTMLElement>('label:has(:checked)');
      if (!option) {
        delete group.dataset.thumb;
        return;
      }
      // Fractional, from the boxes: offsetLeft and offsetWidth round to whole pixels, and options
      // sized by their text never are, so the thumb sat up to half a pixel off its option. The
      // thumb's left: 0 is the group's padding edge, inside its border. (Unlike offsetLeft, the
      // boxes follow a scale transform on an ancestor; no BeastUI component scales a container.)
      const box = group.getBoundingClientRect();
      const at = option.getBoundingClientRect();
      const x = `${at.left - box.left - parseFloat(getComputedStyle(group).borderLeftWidth)}px`;
      const w = `${at.width}px`;
      // Nothing moved: leave a slide in progress alone. (A ResizeObserver also fires once right
      // after it starts observing, which would otherwise cut the user's slide short.)
      if (group.style.getPropertyValue('--b-seg-x') === x && group.style.getPropertyValue('--b-seg-w') === w) return;
      // Same style change as the new position, so the browser applies both at once.
      if (slide) delete group.dataset.jump;
      else group.dataset.jump = '';
      group.style.setProperty('--b-seg-x', x);
      group.style.setProperty('--b-seg-w', w);
      group.dataset.thumb = '';
    };
    place(picked.current);
    picked.current = false;
    const observer = new ResizeObserver(() => place(false));
    for (const child of group.children) observer.observe(child);
    return () => observer.disconnect();
  }, [value, options]);

  return (
    <div {...rest} ref={root} class={cx('b-seg', extraClass)} role="radiogroup" aria-label={label} data-size={size === 'small' ? 'small' : undefined}>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name ?? generated}
            value={option.value}
            checked={option.value === value}
            disabled={option.disabled}
            onChange={() => {
              picked.current = true;
              onChange(option.value);
            }}
          />
          <span>{option.label}</span>
        </label>
      ))}
      <span class="b-seg-thumb" aria-hidden="true" />
    </div>
  );
}
