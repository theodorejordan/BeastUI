/**
 * Separator: an <hr> between two blocks, a <div> when it carries a label, a hidden <span> inside
 * a row. The CSS (components/separator.css) reads data-variant and data-orientation.
 *
 * A labelled one has no role="separator": that role hides its content from screen readers
 * (WAI-ARIA, "Children Presentational"). The vertical forms are decoration, so aria-hidden;
 * pass `aria-hidden={false}` and a role to say otherwise.
 */
import type { ComponentChildren, HTMLAttributes, JSX } from 'preact';
import { cx } from './cx';

type NativeProps = Omit<HTMLAttributes<HTMLElement>, 'class' | 'className' | 'children'> & { class?: string };

export type SeparatorProps = NativeProps &
  (
    | {
        /** A label, then the line: the name of what follows. */
        children: ComponentChildren;
        variant?: never;
        orientation?: never;
      }
    | {
        children?: never;
        /** `line` by default. */
        variant?: 'line' | 'dot';
        /** `vertical` sits between two things in a flex row. `horizontal` by default. */
        orientation?: 'horizontal' | 'vertical';
      }
  );

export function Separator({ variant, orientation, children, class: extraClass, ...rest }: SeparatorProps): JSX.Element {
  const className = cx('b-separator', extraClass);
  // `{count > 0 && 'Today'}` gives false: a plain line, not an empty label.
  if (children != null && typeof children !== 'boolean' && children !== '') {
    return (
      <div {...(rest as HTMLAttributes<HTMLDivElement>)} class={className}>
        {children}
      </div>
    );
  }
  const dot = variant === 'dot' ? 'dot' : undefined;
  if (orientation === 'vertical') {
    return (
      <span
        aria-hidden="true"
        {...(rest as HTMLAttributes<HTMLSpanElement>)}
        class={className}
        data-variant={dot}
        data-orientation="vertical"
      />
    );
  }
  return <hr {...(rest as JSX.IntrinsicElements['hr'])} class={className} data-variant={dot} />;
}
