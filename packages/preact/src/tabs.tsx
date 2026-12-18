/**
 * Tabs: switch between panels of content that share one place.
 * The look lives in @beastui/css (components/tabs.css). This file adds the WAI-ARIA APG tabs
 * keyboard (one tab stop, arrows, Home, End), the ids that tie a tab to its panel, and the mark
 * that slides under the selected tab.
 *
 * Four parts, so the list and the panels can sit in different places of a layout (tabs in a
 * header, panels in the body): <Tabs> holds the state and renders no element of its own.
 */
import type { ButtonHTMLAttributes, ComponentChildren, HTMLAttributes, JSX } from 'preact';
import { createContext } from 'preact';
import { useContext, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { cx } from './cx';

type TabsState = {
  selected: string;
  select: (value: string) => void;
  activation: 'automatic' | 'manual';
  /** The base of every id: `${base}-tab-${value}`, `${base}-panel-${value}`. */
  base: string;
  /** Set by a click or a key, read by the next mark placement: only the user's own pick slides. */
  picked: { current: boolean };
};

const TabsContext = createContext<TabsState | null>(null);

function useTabs(part: string): TabsState {
  const tabs = useContext(TabsContext);
  if (!tabs) throw new Error(`<${part}> must be inside <Tabs>.`);
  return tabs;
}

/** An id-safe form of a value ("Date added" → "Date_added"). */
const safe = (value: string): string => value.replace(/[^\w-]/g, '_');
const tabId = (base: string, value: string): string => `${base}-tab-${safe(value)}`;
const panelId = (base: string, value: string): string => `${base}-panel-${safe(value)}`;

export type TabsProps<T extends string> = {
  children: ComponentChildren;
  /** `automatic` (default): an arrow key selects the tab it moves to, as the APG recommends when
   *  panels show at once. `manual`: arrows only move focus, Enter or Space selects. For panels
   *  that take time to load. */
  activation?: 'automatic' | 'manual';
} & (
  | {
      /** The selected tab. Controlled: the tabs show `value` and report picks through `onChange`. */
      value: T;
      onChange: (value: T) => void;
      defaultValue?: never;
    }
  | {
      /** The tab selected first. The tabs then keep their own state. */
      defaultValue: T;
      onChange?: (value: T) => void;
      value?: never;
    }
);

export function Tabs<T extends string>({
  children,
  activation = 'automatic',
  value,
  defaultValue,
  onChange,
}: TabsProps<T>): JSX.Element {
  const base = useId();
  const picked = useRef(false);
  const [own, setOwn] = useState<string>(defaultValue ?? '');
  const selected = value ?? own;
  const state: TabsState = {
    selected,
    activation,
    base,
    picked,
    select: (next) => {
      if (next === selected) return;
      picked.current = true;
      if (value === undefined) setOwn(next);
      onChange?.(next as T);
    },
  };
  return <TabsContext.Provider value={state}>{children}</TabsContext.Provider>;
}

/** What the parts below pass through to their element: id, data-*, aria-*, handlers they don't own. */
type ListNative = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'className' | 'role' | 'children' | 'onKeyDown'>;

export type TabListProps = ListNative & {
  /** What the tabs switch between, for a screen reader ("Project", "Settings"). */
  label: string;
  children: ComponentChildren;
  /** Extra classes, after `b-tabs`. */
  class?: string;
};

export function TabList({ label, children, class: extraClass, ...rest }: TabListProps): JSX.Element {
  const { selected, select, activation, picked } = useTabs('TabList');
  const root = useRef<HTMLDivElement>(null);

  // Measure the selected tab and move the mark there; again when a tab resizes (fonts loading, a
  // theme with another size, a label that changes). The mark slides only when the user picks; when
  // the app sets the value or the size changes it jumps, like the segmented control's outline.
  useLayoutEffect(() => {
    const list = root.current;
    if (!list) return;
    const place = (slide: boolean): void => {
      const tab = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      if (!tab) {
        delete list.dataset.mark;
        return;
      }
      // Keep the selected tab inside a list that scrolls. By hand, not scrollIntoView, which
      // would also scroll the page.
      const air = tab.offsetTop; // the list's padding = the air around the tabs
      if (tab.offsetLeft - air < list.scrollLeft) list.scrollLeft = tab.offsetLeft - air;
      else if (tab.offsetLeft + tab.offsetWidth + air > list.scrollLeft + list.clientWidth) {
        list.scrollLeft = tab.offsetLeft + tab.offsetWidth + air - list.clientWidth;
      }
      const x = `${tab.offsetLeft}px`;
      const w = `${tab.offsetWidth}px`;
      // Nothing moved: leave a slide in progress alone (a ResizeObserver fires once on start).
      if (list.style.getPropertyValue('--b-tabs-x') === x && list.style.getPropertyValue('--b-tabs-w') === w) return;
      if (slide) delete list.dataset.jump;
      else list.dataset.jump = '';
      list.style.setProperty('--b-tabs-x', x);
      list.style.setProperty('--b-tabs-w', w);
      list.dataset.mark = '';
    };
    place(picked.current);
    picked.current = false;
    const observer = new ResizeObserver(() => place(false));
    for (const child of list.children) observer.observe(child);
    return () => observer.disconnect();
  }, [selected, children]);

  const onKeyDown = (event: KeyboardEvent): void => {
    const list = root.current;
    if (!list || event.altKey || event.ctrlKey || event.metaKey) return;
    const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')];
    const here = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (here < 0) return;
    // Right means "next" left to right, "previous" right to left.
    const forward = getComputedStyle(list).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = forward === 'ArrowRight' ? 'ArrowLeft' : 'ArrowRight';
    let next: number;
    if (event.key === forward) next = (here + 1) % tabs.length;
    else if (event.key === back) next = (here - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    const tab = tabs[next]!;
    tab.focus();
    if (activation === 'automatic') select(tab.dataset.value!);
  };

  return (
    <div
      {...rest}
      ref={root}
      class={cx('b-tabs', extraClass)}
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {children}
      <span class="b-tabs-mark" aria-hidden="true" />
    </div>
  );
}

type TabNative = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'class' | 'className' | 'id' | 'role' | 'type' | 'value' | 'children' | 'disabled' | 'tabIndex' | 'onClick'
>;

export type TabProps = TabNative & {
  /** Ties the tab to the <TabPanel> with the same value. */
  value: string;
  /** What the tab shows. Text, or an icon with text. */
  children: ComponentChildren;
  /** A tab that can't be picked right now: faded, skipped by the arrow keys. */
  disabled?: boolean;
};

export function Tab({ value, children, disabled, ...rest }: TabProps): JSX.Element {
  const { selected, select, base } = useTabs('Tab');
  const on = value === selected;
  return (
    <button
      {...rest}
      type="button"
      class="b-tab"
      role="tab"
      id={tabId(base, value)}
      aria-controls={panelId(base, value)}
      aria-selected={on}
      // One tab stop: the selected tab. The arrows reach the others.
      tabIndex={on ? 0 : -1}
      disabled={disabled}
      data-value={value}
      onClick={() => select(value)}
    >
      {children}
    </button>
  );
}

type PanelNative = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'className' | 'id' | 'role' | 'children' | 'tabIndex' | 'hidden'>;

export type TabPanelProps = PanelNative & {
  /** The <Tab> this panel belongs to. */
  value: string;
  children: ComponentChildren;
  /** Keep the content in the page while another tab is selected (hidden). For a form whose typing
   *  must survive a switch, or a scroll position. By default it is removed. */
  keepMounted?: boolean;
  class?: string;
};

export function TabPanel({ value, children, keepMounted, class: extraClass, ...rest }: TabPanelProps): JSX.Element {
  const { selected, base } = useTabs('TabPanel');
  const on = value === selected;
  // The element stays even when hidden and empty, so every tab's aria-controls points at
  // something.
  return (
    <div
      {...rest}
      class={cx(extraClass)}
      role="tabpanel"
      id={panelId(base, value)}
      aria-labelledby={tabId(base, value)}
      // Reachable with Tab even when it holds nothing focusable (APG).
      tabIndex={0}
      hidden={!on}
    >
      {on || keepMounted ? children : null}
    </div>
  );
}
