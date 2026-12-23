/**
 * Menu: a list of actions opened by a button, or by a right-click on an area. The look lives in @beastui/css
 * (components/menu.css): class="b-menu".
 *
 * <Menu trigger={<Button>More</Button>}>
 *   <MenuItem onSelect={rename}>Rename</MenuItem>
 *   <MenuSeparator />
 *   <MenuItem tone="danger" onSelect={remove}>Delete</MenuItem>
 * </Menu>
 *
 * Keys (WAI-ARIA APG, Menu Button pattern):
 * - on the button: Enter, Space or a click opens it; ↓ opens on the first item, ↑ on the last.
 *   A click focuses the menu itself, so no item lights up under a pointer that hasn't moved;
 * - in the menu: ↑ ↓ move and wrap, Home and End, a letter jumps to the next item starting with
 *   it, Enter or Space runs the item and closes, Escape or Tab closes; focus goes back to the
 *   button. The pointer moves the focus too: one highlight, never two.
 * - a disabled item stays in the list, faded, but the keys skip it and a click does nothing.
 *
 * openOn="contextmenu": `trigger` is an area (a list, a Tree). A right-click opens the menu at the
 * pointer; the Menu key or Shift+F10 opens it under the focused element, on the first item.
 *
 * The button gets the ARIA attributes and popovertarget (cloneElement, no wrapper). The menu is
 * rendered right after it, so it inherits a data-theme set on an ancestor.
 */
import type { ButtonHTMLAttributes, ComponentChildren, HTMLAttributes, JSX, RefObject, VNode } from 'preact';
import { cloneElement, createContext } from 'preact';
import { useContext, useEffect, useId, useRef } from 'preact/hooks';
import { chain, hide, useFloating, type Align, type Origin, type Side } from './floating';
import { place } from './position';
import { moveFocus } from './roving';

const MenuContext = createContext<{ close: () => void } | null>(null);

/** The items the keys move through: disabled ones are skipped. */
const items = (box: HTMLElement): HTMLElement[] =>
  Array.from(box.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])'));

/** Passed through to the menu's own box: data-*, aria-*, and an `id` of your own. */
type MenuNative = Omit<
  HTMLAttributes<HTMLDivElement>,
  'class' | 'className' | 'role' | 'children' | 'popover' | 'tabIndex' | 'onKeyDown' | 'aria-labelledby'
>;

type MenuCommon = MenuNative & {
  /** MenuItem, MenuSeparator, MenuGroup. */
  children: ComponentChildren;
  /** Called when it opens or closes, however that happened. */
  onOpenChange?: (open: boolean) => void;
};

type ButtonMenuProps = MenuCommon & {
  /** `click` (default): `trigger` is a button. `contextmenu`: an area to right-click. */
  openOn?: 'click';
  /** One button. It keeps its own handlers. */
  trigger: VNode<any>;
  /** The preferred side. It flips when there is no room. */
  side?: Side;
  /** Lined up with the button's start edge (default), its end edge, or centred on it. */
  align?: Align;
  onBeforeOpen?: never;
};

type AreaMenuProps = MenuCommon & {
  openOn: 'contextmenu';
  /** The area: one element, or a component that passes its handlers on (Tree). */
  trigger: VNode<any>;
  /** Names the menu: there is no button to do it. */
  'aria-label': string;
  /**
   * Called before it opens, with the element under the pointer (or the focused one): the place to
   * note which row it is about. Return false to leave the browser's own menu.
   */
  onBeforeOpen?: (target: Element) => boolean | void;
  side?: never;
  align?: never;
};

export type MenuProps = ButtonMenuProps | AreaMenuProps;

export function Menu(props: MenuProps): JSX.Element {
  return props.openOn === 'contextmenu' ? <AreaMenu {...props} /> : <ButtonMenu {...props} />;
}

type BoxProps = MenuNative & {
  box: RefObject<HTMLDivElement | null>;
  close: () => void;
  labelledBy?: string;
  children: ComponentChildren;
};

/** The menu itself, the same whatever opened it. */
function MenuBox({ box, close, labelledBy, children, ...rest }: BoxProps): JSX.Element {
  const onKeyDown = (event: KeyboardEvent): void => {
    const el = box.current;
    if (!el) return;
    if (moveFocus(event, items(el), true)) return;
    if (event.key === 'Tab') {
      // The APG lets Tab close the menu; focus goes back to where it was, not two stops away.
      event.preventDefault();
      close();
    }
  };

  return (
    <div
      {...rest}
      ref={box}
      class="b-menu"
      role="menu"
      aria-labelledby={labelledBy}
      popover="auto"
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <MenuContext.Provider value={{ close }}>{children}</MenuContext.Provider>
    </div>
  );
}

function ButtonMenu({
  trigger,
  children,
  side = 'bottom',
  align = 'start',
  onOpenChange,
  id,
  openOn: _openOn,
  onBeforeOpen: _onBeforeOpen,
  ...rest
}: ButtonMenuProps): JSX.Element {
  const props = trigger.props as Record<string, any>;
  const auto = useId();
  const triggerId: string = props.id ?? `${auto}-trigger`;
  const menuId = id ?? `${auto}-menu`;
  // Where focus lands when it opens: the menu itself after a click, an item after a key.
  const start = useRef<'menu' | 'first' | 'last'>('first');

  const focusStart = (el: HTMLElement): void => {
    const list = items(el);
    const target = start.current === 'menu' ? el : start.current === 'last' ? list.at(-1) : list[0];
    (target ?? el).focus();
  };

  const { box, open } = useFloating(triggerId, side, align, (isOpen, el) => {
    if (isOpen) focusStart(el);
    onOpenChange?.(isOpen);
  });

  const close = (): void => hide(box.current, triggerId);

  const button = cloneElement(trigger, {
    id: triggerId,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': menuId,
    popovertarget: menuId,
    onPointerDown: chain(props.onPointerDown, () => (start.current = 'menu')),
    onKeyDown: chain(props.onKeyDown, (event: KeyboardEvent) => {
      const el = box.current;
      if (!el) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        start.current = event.key === 'ArrowUp' ? 'last' : 'first';
        if (el.matches(':popover-open')) focusStart(el);
        else el.showPopover();
      } else if (event.key === 'Enter' || event.key === ' ') {
        start.current = 'first';
      }
    }),
  });

  return (
    <>
      {button}
      <MenuBox {...rest} id={menuId} box={box} close={close} labelledBy={triggerId}>
        {children}
      </MenuBox>
    </>
  );
}

/**
 * macOS and Linux send contextmenu while the button is still down. The browser then takes its
 * release for a click outside, and closes the menu that just opened: `again` reopens it, before
 * the next paint. Windows sends it after the release: the next press ends the wait.
 */
function onRelease(again: () => void): () => void {
  const stop = (): void => {
    window.removeEventListener('pointerup', release, true);
    window.removeEventListener('pointerdown', stop, true);
  };
  const release = (): void => {
    stop();
    again();
  };
  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointerdown', stop, true);
  return stop;
}

function AreaMenu({
  trigger,
  children,
  onOpenChange,
  onBeforeOpen,
  openOn: _openOn,
  side: _side,
  align: _align,
  onContextMenu,
  ...rest
}: AreaMenuProps): JSX.Element {
  const props = trigger.props as Record<string, any>;
  const origin = useRef<Origin | null>(null);
  const told = useRef(false);
  const { box } = useFloating('', 'bottom', 'start', (isOpen) => {
    // Reopened on release (below): the app saw it open once, it isn't told twice.
    if (told.current !== isOpen) onOpenChange?.(isOpen);
    told.current = isOpen;
  }, origin);
  const stopWaiting = useRef<(() => void) | null>(null);
  useEffect(() => () => stopWaiting.current?.(), []);

  const close = (): void => hide(box.current, '', origin.current);

  const show = (el: HTMLElement, pointer: boolean): void => {
    if (!origin.current) return;
    if (!el.matches(':popover-open')) el.showPopover();
    place(origin.current.anchor, el, 'bottom', 'start');
    // Now, not on `toggle`: the Menu key's own contextmenu event then lands in the menu.
    ((pointer ? null : items(el)[0]) ?? el).focus();
  };

  /** At `point`, or under `target` when a key opened it. */
  const openAt = (event: Event, target: Element, point: { x: number; y: number } | null): void => {
    const el = box.current;
    // Already handled: by the app, or by a smaller area inside this one.
    if (!el || event.defaultPrevented || onBeforeOpen?.(target) === false) return;
    event.preventDefault();
    const active = document.activeElement;
    // Safari doesn't focus a clicked button: fall back on the nearest thing that takes the focus.
    const back =
      active && active !== document.body && !el.contains(active)
        ? active
        : target.closest('button, a[href], input, select, textarea, [tabindex]');
    origin.current = { anchor: point ?? target, back: back as HTMLElement | null };
    show(el, point !== null);
    stopWaiting.current?.();
    if (point) stopWaiting.current = onRelease(() => show(el, true));
  };

  const area = cloneElement(trigger, {
    onContextMenu: chain(props.onContextMenu, (event: MouseEvent) => {
      // Chromium says -1 when the event came from a key: its position is the middle of the area.
      const point = event.button === -1 ? null : { x: event.clientX, y: event.clientY };
      openAt(event, event.target as Element, point);
    }),
    onKeyDown: chain(props.onKeyDown, (event: KeyboardEvent) => {
      // Not every browser turns these keys into a contextmenu event.
      if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
        openAt(event, event.target as Element, null);
      }
    }),
  });

  return (
    <>
      {area}
      <MenuBox
        {...rest}
        box={box}
        close={close}
        onContextMenu={chain(onContextMenu as any, (event: MouseEvent) => event.preventDefault())}
      >
        {children}
      </MenuBox>
    </>
  );
}

type ItemNative = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'class' | 'className' | 'role' | 'type' | 'children' | 'disabled' | 'tabIndex' | 'onClick' | 'onPointerMove' | 'onPointerLeave'
>;

export type MenuItemProps = ItemNative & {
  /** Runs after the menu has closed, so a modal it opens takes the focus. */
  onSelect?: () => void;
  /** `danger`: an action that destroys or can't be undone. */
  tone?: 'danger';
  /** Faded, skipped by the keys, does nothing. Say on the page why, if it matters. */
  disabled?: boolean;
  /** The text, with an optional leading <svg class="b-icon">. */
  children: ComponentChildren;
};

export function MenuItem({ onSelect, tone, disabled, children, ...rest }: MenuItemProps): JSX.Element {
  const menu = useContext(MenuContext);
  return (
    <button
      {...rest}
      type="button"
      class="b-menu-item"
      role="menuitem"
      tabIndex={-1}
      data-tone={tone}
      aria-disabled={disabled ? 'true' : undefined}
      onClick={() => {
        if (disabled) return;
        menu?.close();
        onSelect?.();
      }}
      onPointerMove={(event) => {
        const el = event.currentTarget;
        if (disabled) el.closest<HTMLElement>('.b-menu')?.focus();
        else if (document.activeElement !== el) el.focus();
      }}
      onPointerLeave={(event) => {
        // Off the items: no highlight left behind, the keys still work from the menu.
        const el = event.currentTarget;
        if (document.activeElement === el) el.closest<HTMLElement>('.b-menu')?.focus();
      }}
    >
      {children}
    </button>
  );
}

export function MenuSeparator(): JSX.Element {
  return <div class="b-menu-separator" role="separator" />;
}

type GroupNative = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'className' | 'role' | 'children' | 'aria-labelledby'>;

export type MenuGroupProps = GroupNative & {
  /** The group's name, shown small and muted above its items, and read before them. */
  label: string;
  children: ComponentChildren;
};

export function MenuGroup({ label, children, ...rest }: MenuGroupProps): JSX.Element {
  const id = useId();
  return (
    <div {...rest} class="b-menu-group" role="group" aria-labelledby={id}>
      <div class="b-menu-label" id={id}>
        {label}
      </div>
      {children}
    </div>
  );
}
