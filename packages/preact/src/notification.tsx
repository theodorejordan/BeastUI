/**
 * Notification: news about something that just happened, in a corner of the screen.
 * The look lives in @beastui/css (components/notification.css), on the alert's box.
 *
 * The app mounts <Notifications /> once, at its root, then calls notify() from anywhere, a
 * fetch's error handler included (as Sonner and Mantine do). One region per app: one place
 * to look.
 *
 * What this file does:
 * - a store outside Preact: notify() and dismiss() work before, after and outside components;
 * - announcement: a screen reader only reads what changes inside a live region that was
 *   already there (MDN, ARIA live regions). The region is mounted first, empty; each
 *   notification's text is then copied into it, role="alert" for an error, role="status" else;
 * - timing: every notification leaves after 5 s, unless the app sets its duration (owner: errors
 *   and actions too). The clock stops while the pointer or the focus is in the region, and while
 *   the tab is hidden, so the user can reach an action before it goes;
 * - modals: a modal <dialog> makes the page inert, top layer included. While one is open the
 *   region moves inside it, so it stays usable and announced;
 * - F8 moves the focus to the list, so a keyboard reaches a notification's buttons;
 * - a closed notification's focus goes to the next one, or back to where it came from.
 */
import { createPortal, type ComponentChildren, type JSX } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Alert, type AlertTone } from './alert';

export type NotifyOptions = {
  /** neutral (default) informs; danger says something failed; warning needs care. */
  tone?: AlertTone;
  /** One short line, in medium weight. */
  title?: ComponentChildren;
  /** The message, under the title. */
  message?: ComponentChildren;
  /** Replaces the tone's icon. false: no icon. */
  icon?: ComponentChildren | false;
  /**
   * One or two buttons under the text. A function gets `close`, for a button that also closes
   * it ("Undo"). What an action does must also be possible elsewhere: the notification leaves.
   */
  actions?: ComponentChildren | ((close: () => void) => ComponentChildren);
  /** Milliseconds on screen. null: until closed. */
  duration?: number | null;
  /** Your own id: a second notify() with the same id replaces the first. */
  id?: string;
};

export type NotificationsProps = {
  /** The corner. bottom-end by default. */
  placement?: 'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';
  /** The region's name, for a screen reader. */
  label?: string;
  /** The key that moves the focus to the notifications. false: none. */
  hotkey?: string | false;
  /** The Dismiss button's name. */
  dismissLabel?: string;
};

type Item = NotifyOptions & { id: string; duration: number | null };

// ---------- The store ----------

let items: Item[] = [];
const listeners = new Set<() => void>();
let counter = 0;

const emit = (): void => listeners.forEach((l) => l());

/** Shows a notification. Returns its id, for dismiss(). */
export function notify(options: NotifyOptions): string {
  const id = options.id ?? `b-notification-${++counter}`;
  const duration = options.duration !== undefined ? options.duration : 5000;
  const item: Item = { ...options, id, duration };
  const at = items.findIndex((i) => i.id === id);
  items = at === -1 ? [...items, item] : items.map((i, n) => (n === at ? item : i));
  emit();
  return id;
}

/** Closes one notification, or all of them with no id. */
export function dismiss(id?: string): void {
  items = id === undefined ? [] : items.filter((i) => i.id !== id);
  emit();
}

function useItems(): Item[] {
  const [, rerender] = useState(0);
  useLayoutEffect(() => {
    const l = (): void => rerender((n) => n + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  return items;
}

// ---------- The region ----------

/** The open modal dialog on top, or the body. */
function host(): HTMLElement {
  const modals = [...document.querySelectorAll('dialog')].filter((d) => d.matches(':modal'));
  return modals.at(-1) ?? document.body;
}

const textOf = (el: Element | null): string => (el?.textContent ?? '').trim();

export function Notifications({
  placement = 'bottom-end',
  label = 'Notifications',
  hotkey = 'F8',
  dismissLabel = 'Dismiss',
}: NotificationsProps): JSX.Element | null {
  const all = useItems();
  // The region is our own element, moved between the body and an open modal.
  const region = useMemo(() => (typeof document === 'undefined' ? null : document.createElement('section')), []);
  const list = useRef<HTMLOListElement>(null);
  const polite = useRef<HTMLDivElement>(null);
  const urgent = useRef<HTMLDivElement>(null);
  // Leaving ones stay drawn until their motion ends.
  // Decided during render, not in an effect: an element must stay mounted from the first render
  // without its item, or Preact unmounts it and the leaving motion never plays.
  const leaving = useRef(new Map<string, Item>());
  const lastDrawn = useRef<Item[]>([]);
  const [, rerender] = useState(0);
  const shownBefore = useRef(new Map<string, Item>());
  const seen = useRef<string[]>([]);
  const [hover, setHover] = useState(false);
  const [focusIn, setFocusIn] = useState(false);
  const [hidden, setHidden] = useState(typeof document !== 'undefined' && document.hidden);
  // Where the focus was before it came into the region.
  const cameFrom = useRef<HTMLElement | null>(null);

  const visible = all;

  // Attributes, and the move to wherever it can be used.
  useLayoutEffect(() => {
    if (!region) return;
    region.className = 'b-notifications';
    region.setAttribute('popover', 'manual');
    region.setAttribute('aria-label', label);
    region.dataset.placement = placement;
  }, [region, label, placement]);

  useLayoutEffect(() => {
    if (!region) return;
    const place = (): void => {
      const target = host();
      if (region.parentElement !== target) target.append(region);
      if (!region.matches(':popover-open')) region.showPopover();
    };
    place();
    // showModal() and close() set or remove [open]; a dialog removed while open goes too.
    const watch = new MutationObserver(place);
    watch.observe(document.body, { subtree: true, childList: true, attributeFilter: ['open'] });
    return () => {
      watch.disconnect();
      region.remove();
    };
  }, [region]);

  // Announce the ones that just came on screen.
  useLayoutEffect(() => {
    const before = shownBefore.current;
    const now = new Map(visible.map((i) => [i.id, i]));
    for (const item of visible) {
      if (before.get(item.id) === item) continue;
      const box = list.current?.querySelector(`[data-id="${CSS.escape(item.id)}"]`);
      const text = [textOf(box?.querySelector('.b-alert__title') ?? null), textOf(box?.querySelector('.b-alert__description') ?? null)]
        .filter(Boolean)
        .join('. ');
      const into = item.tone === 'danger' ? urgent.current : polite.current;
      if (!text || !into) continue;
      const line = document.createElement('p');
      line.dataset.id = item.id;
      line.textContent = text;
      into.append(line);
    }
    // A line leaves with its notification: the live region only ever holds what is on screen.
    for (const id of before.keys()) {
      if (!now.has(id)) {
        polite.current?.querySelector(`[data-id="${CSS.escape(id)}"]`)?.remove();
        urgent.current?.querySelector(`[data-id="${CSS.escape(id)}"]`)?.remove();
      }
    }
    shownBefore.current = now;
  });

  // The focus leaves with a notification that was closed: to the next one, or back.
  const closeAndRefocus = (id: string): void => {
    const live = [...(list.current?.querySelectorAll<HTMLElement>('.b-notification:not([data-leaving])') ?? [])];
    const el = live.find((n) => n.dataset.id === id);
    if (el?.contains(document.activeElement)) {
      const at = live.indexOf(el);
      const rest = live.filter((n) => n !== el);
      const next = rest[at] ?? rest[at - 1];
      const back = cameFrom.current?.isConnected ? cameFrom.current : null;
      (next?.querySelector<HTMLElement>('.b-alert__close') ?? back)?.focus();
    }
    dismiss(id);
  };

  useEffect(() => {
    const onVisibility = (): void => setHidden(document.hidden);
    const onKey = (e: KeyboardEvent): void => {
      if (!hotkey || e.key !== hotkey || !list.current?.querySelector('.b-notification')) return;
      e.preventDefault();
      if (!region?.contains(document.activeElement) && document.activeElement instanceof HTMLElement) {
        cameFrom.current = document.activeElement;
      }
      list.current.focus();
    };
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('keydown', onKey);
    };
  }, [hotkey, region]);

  if (!region) return null;
  const paused = hover || focusIn || hidden;
  // What was drawn and is no longer in the store is leaving; one that comes back is not.
  for (const i of lastDrawn.current) if (!visible.some((v) => v.id === i.id)) leaving.current.set(i.id, i);
  for (const i of visible) leaving.current.delete(i.id);
  // Oldest first, as they came: a leaving one keeps its place until it is gone.
  for (const i of visible) if (!seen.current.includes(i.id)) seen.current.push(i.id);
  const drawn = [...visible, ...leaving.current.values()].sort(
    (a, b) => seen.current.indexOf(a.id) - seen.current.indexOf(b.id),
  );
  lastDrawn.current = visible;

  return createPortal(
    <>
      <ol
        ref={list}
        class="b-notifications__list"
        tabIndex={-1}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocusIn={(e) => {
          const from = e.relatedTarget;
          if (from instanceof HTMLElement && !region.contains(from)) cameFrom.current = from;
          setFocusIn(true);
        }}
        onFocusOut={(e) => {
          if (!(e.relatedTarget instanceof Node) || !region.contains(e.relatedTarget)) setFocusIn(false);
        }}
      >
        {drawn.map((item) => (
          <Entry
            key={item.id}
            item={item}
            leaving={!visible.includes(item)}
            paused={paused}
            dismissLabel={dismissLabel}
            onClose={() => closeAndRefocus(item.id)}
            onGone={() => {
              seen.current = seen.current.filter((id) => id !== item.id);
              leaving.current.delete(item.id);
              rerender((n) => n + 1);
            }}
          />
        ))}
      </ol>
      <div ref={polite} class="b-notifications__announce" role="status" />
      <div ref={urgent} class="b-notifications__announce" role="alert" />
    </>,
    region,
  );
}

// ---------- One notification ----------

type EntryProps = {
  item: Item;
  leaving: boolean;
  paused: boolean;
  dismissLabel: string;
  onClose: () => void;
  onGone: () => void;
};

function Entry({ item, leaving, paused, dismissLabel, onClose, onGone }: EntryProps): JSX.Element {
  const ref = useRef<HTMLLIElement>(null);
  // Time left on its clock, kept across pauses.
  const left = useRef(item.duration);
  const latestClose = useRef(onClose);
  latestClose.current = onClose;

  useEffect(() => {
    left.current = item.duration;
  }, [item]);

  useEffect(() => {
    if (leaving || paused || left.current === null) return;
    const start = performance.now();
    const timer = setTimeout(() => latestClose.current(), left.current);
    return () => {
      clearTimeout(timer);
      if (left.current !== null) left.current = Math.max(0, left.current - (performance.now() - start));
    };
  }, [leaving, paused, item]);

  // Wait for the leaving motion (none under reduced motion), then go.
  useLayoutEffect(() => {
    if (!leaving || !ref.current) return;
    let done = false;
    const go = (): void => {
      if (!done) (done = true), onGone();
    };
    const motions = ref.current.getAnimations();
    if (motions.length === 0) go();
    else void Promise.allSettled(motions.map((m) => m.finished)).then(go);
  }, [leaving]);

  const actions = typeof item.actions === 'function' ? item.actions(onClose) : item.actions;
  return (
    <li ref={ref} class="b-notification" data-id={item.id} data-leaving={leaving || undefined} inert={leaving || undefined}>
      <Alert
        tone={item.tone}
        title={item.title}
        icon={item.icon}
        actions={actions}
        onDismiss={onClose}
        dismissLabel={dismissLabel}
      >
        {item.message}
      </Alert>
    </li>
  );
}
