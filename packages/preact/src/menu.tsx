/**
 * Menu: a list of actions opened by a button. The look lives in @beastui/css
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
 * The button gets the ARIA attributes and popovertarget (cloneElement, no wrapper). The menu is
 * rendered right after it, so it inherits a data-theme set on an ancestor.
 */
import type { ButtonHTMLAttributes, ComponentChildren, HTMLAttributes, JSX, VNode } from 'preact';
import { cloneElement, createContext } from 'preact';
import { useContext, useId, useRef } from 'preact/hooks';
import { chain, hide, useFloating, type Align, type Side } from './floating';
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

export type MenuProps = MenuNative & {
  /** One button. It keeps its own handlers. */
  trigger: VNode<any>;
  /** MenuItem, MenuSeparator, MenuGroup. */
  children: ComponentChildren;
  /** The preferred side. It flips when there is no room. */
  side?: Side;
  /** Lined up with the button's start edge (default), its end edge, or centred on it. */
  align?: Align;
  /** Called when it opens or closes, however that happened. */
  onOpenChange?: (open: boolean) => void;
};

export function Menu({
  trigger,
  children,
  side = 'bottom',
  align = 'start',
  onOpenChange,
  id,
  ...rest
}: MenuProps): JSX.Element {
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

  const onKeyDown = (event: KeyboardEvent): void => {
    const el = box.current;
    if (!el) return;
    if (moveFocus(event, items(el), true)) return;
    if (event.key === 'Tab') {
      // The APG lets Tab close the menu; focus goes back to the button, not two stops away.
      event.preventDefault();
      close();
    }
  };

  return (
    <>
      {button}
      <div
        {...rest}
        ref={box}
        id={menuId}
        class="b-menu"
        role="menu"
        aria-labelledby={triggerId}
        popover="auto"
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <MenuContext.Provider value={{ close }}>{children}</MenuContext.Provider>
      </div>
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
