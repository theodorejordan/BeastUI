import '@beastui/css/beastui.css';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Button } from './button';
import { Menu, MenuGroup, MenuItem, MenuSeparator } from './menu';
import { Modal } from './modal';
import { Popover } from './popover';
import { Tree } from './tree';

const root = document.body.appendChild(document.createElement('div'));
afterEach(() => {
  render(null, root);
});

const menu = (): HTMLElement => document.querySelector('.b-menu')!;
const isOpen = (el: HTMLElement): boolean => el.matches(':popover-open');
const trigger = (): HTMLElement => page.getByRole('button', { name: 'More' }).element() as HTMLElement;
const focused = (): string => document.activeElement?.textContent?.trim() ?? '';
// The toggle event is a task: let it run.
const settle = () => new Promise((r) => setTimeout(r, 30));

function Example(props: { onRename?: () => void; onDelete?: () => void }) {
  return (
    <>
      <button type="button">Before</button>
      <Menu trigger={<Button>More</Button>}>
        <MenuGroup label="File">
          <MenuItem onSelect={props.onRename}>Rename</MenuItem>
          <MenuItem disabled>Move</MenuItem>
          <MenuItem>Duplicate</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem tone="danger" onSelect={props.onDelete}>
          Delete
        </MenuItem>
      </Menu>
    </>
  );
}

describe('Menu', () => {
  it('ties the button to the menu', () => {
    render(<Example />, root);
    const button = trigger();
    expect(isOpen(menu())).toBe(false);
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe(menu().id);
    expect(menu().getAttribute('aria-labelledby')).toBe(button.id);
    const group = menu().querySelector('[role="group"]')!;
    expect(document.getElementById(group.getAttribute('aria-labelledby')!)?.textContent).toBe('File');
  });

  it('a click opens it under the button, focus on the menu, no item lit', async () => {
    render(<Example />, root);
    await userEvent.click(trigger());
    await settle();
    expect(isOpen(menu())).toBe(true);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(menu());
    const b = trigger().getBoundingClientRect();
    const m = menu().getBoundingClientRect();
    expect(Math.round(m.left)).toBe(Math.round(b.left));
    expect(m.top).toBeGreaterThan(b.bottom);
  });

  it('a second click on the button closes it', async () => {
    render(<Example />, root);
    await userEvent.click(trigger());
    await settle();
    await userEvent.click(trigger());
    await settle();
    expect(isOpen(menu())).toBe(false);
  });

  it('keys: ↓ opens on the first item, arrows skip disabled and wrap, Home/End, letters', async () => {
    render(<Example />, root);
    trigger().focus();
    await userEvent.keyboard('{ArrowDown}');
    await settle();
    expect(focused()).toBe('Rename');
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('Duplicate');
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('Delete');
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('Rename');
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('Delete');
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('Rename');
    await userEvent.keyboard('d');
    expect(focused()).toBe('Duplicate');
    await userEvent.keyboard('d');
    expect(focused()).toBe('Delete');
  });

  it('↑ opens on the last item', async () => {
    render(<Example />, root);
    trigger().focus();
    await userEvent.keyboard('{ArrowUp}');
    await settle();
    expect(focused()).toBe('Delete');
  });

  it('Enter runs the item, closes, and gives focus back to the button', async () => {
    const onRename = vi.fn();
    render(<Example onRename={onRename} />, root);
    trigger().focus();
    await userEvent.keyboard('{Enter}');
    await settle();
    expect(focused()).toBe('Rename');
    await userEvent.keyboard('{Enter}');
    await settle();
    expect(onRename).toHaveBeenCalledTimes(1);
    expect(isOpen(menu())).toBe(false);
    expect(document.activeElement).toBe(trigger());
  });

  it('a disabled item does nothing', async () => {
    render(<Example />, root);
    await userEvent.click(trigger());
    await settle();
    // force: Playwright won't click an aria-disabled element; a user still can.
    await userEvent.click(page.getByRole('menuitem', { name: 'Move' }), { force: true });
    await settle();
    expect(isOpen(menu())).toBe(true);
  });

  it('Escape and Tab close it, focus back on the button', async () => {
    render(<Example />, root);
    trigger().focus();
    await userEvent.keyboard('{ArrowDown}');
    await settle();
    await userEvent.keyboard('{Escape}');
    await settle();
    expect(isOpen(menu())).toBe(false);
    expect(document.activeElement).toBe(trigger());
    await userEvent.keyboard('{ArrowDown}');
    await settle();
    await userEvent.keyboard('{Tab}');
    await settle();
    expect(isOpen(menu())).toBe(false);
    expect(document.activeElement).toBe(trigger());
  });

  it('a click outside closes it and leaves focus where it was clicked', async () => {
    render(<Example />, root);
    await userEvent.click(trigger());
    await settle();
    const before = page.getByRole('button', { name: 'Before' });
    await userEvent.click(before);
    await settle();
    expect(isOpen(menu())).toBe(false);
    expect(document.activeElement).toBe(before.element());
  });

  it('the pointer moves the focus: one highlight', async () => {
    render(<Example />, root);
    await userEvent.click(trigger());
    await settle();
    await userEvent.hover(page.getByRole('menuitem', { name: 'Duplicate' }));
    expect(focused()).toBe('Duplicate');
  });

  it('Escape in a modal closes the menu, not the modal', async () => {
    render(
      <Modal open aria-label="Files" onClose={() => {}}>
        <Menu trigger={<Button>More</Button>}>
          <MenuItem>Rename</MenuItem>
        </Menu>
      </Modal>,
      root,
    );
    await settle();
    trigger().focus();
    await userEvent.keyboard('{ArrowDown}');
    await settle();
    await userEvent.keyboard('{Escape}');
    await settle();
    expect(isOpen(menu())).toBe(false);
    expect((document.querySelector('dialog') as HTMLDialogElement).open).toBe(true);
  });
});

describe('Menu on right-click', () => {
  const box = (): HTMLElement => document.querySelector('[data-test-context-menu-box]')!;
  const area = (): HTMLElement => document.querySelector('[data-test-context-menu-target]')!;
  const row = (): HTMLElement => document.querySelector('[data-test-context-menu-row]')!;
  const at = (x: number, y: number) => userEvent.click(area(), { button: 'right', position: { x, y } });

  function Area(props: { onBeforeOpen?: (el: Element) => boolean | void; onOpenChange?: (open: boolean) => void; onSelect?: () => void }) {
    return (
      <Menu
        openOn="contextmenu"
        aria-label="Row actions"
        data-test-context-menu-box=""
        onBeforeOpen={props.onBeforeOpen}
        onOpenChange={props.onOpenChange}
        trigger={
          <div data-test-context-menu-target="" style={{ inlineSize: '300px', blockSize: '200px' }}>
            <button type="button" data-test-context-menu-row="">
              Row
            </button>
          </div>
        }
      >
        <MenuItem onSelect={props.onSelect}>Rename</MenuItem>
        <MenuItem>Delete</MenuItem>
      </Menu>
    );
  }

  it('opens at the pointer, no item lit, and a second right-click moves it', async () => {
    const onOpenChange = vi.fn();
    render(<Area onOpenChange={onOpenChange} />, root);
    const a = area().getBoundingClientRect();
    await at(50, 60);
    await settle();
    expect(isOpen(box())).toBe(true);
    expect(box().getAttribute('role')).toBe('menu');
    expect(box().getAttribute('aria-label')).toBe('Row actions');
    expect(document.activeElement).toBe(box());
    expect(box().getBoundingClientRect().left).toBeCloseTo(a.left + 50, 0);
    expect(box().getBoundingClientRect().top).toBeCloseTo(a.top + 60, 0);
    await at(20, 40);
    await settle();
    expect(isOpen(box())).toBe(true);
    expect(box().getBoundingClientRect().left).toBeCloseTo(a.left + 20, 0);
    expect(box().getBoundingClientRect().top).toBeCloseTo(a.top + 40, 0);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it.each(['{Shift>}{F10}{/Shift}', '{ContextMenu}'])('%s opens it under the focused element, on the first item', async (keys) => {
    render(<Area />, root);
    row().focus();
    await userEvent.keyboard(keys);
    await settle();
    expect(isOpen(box())).toBe(true);
    expect(focused()).toBe('Rename');
    const r = row().getBoundingClientRect();
    expect(box().getBoundingClientRect().left).toBeCloseTo(Math.max(r.left, 8), 0);
    expect(box().getBoundingClientRect().top).toBeGreaterThan(r.bottom);
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('Delete');
  });

  it.each(['{Escape}', '{Tab}', '{Enter}'])('%s closes it, focus back where it was', async (key) => {
    const onSelect = vi.fn();
    render(<Area onSelect={onSelect} />, root);
    row().focus();
    await userEvent.keyboard('{Shift>}{F10}{/Shift}');
    await settle();
    await userEvent.keyboard(key);
    await settle();
    expect(isOpen(box())).toBe(false);
    expect(document.activeElement).toBe(row());
    expect(onSelect).toHaveBeenCalledTimes(key === '{Enter}' ? 1 : 0);
  });

  it('stays on the screen near its bottom right corner', async () => {
    render(<Area />, root);
    const x = document.documentElement.clientWidth - 3;
    const y = window.innerHeight - 3;
    area().dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: x, clientY: y }));
    await settle();
    const b = box().getBoundingClientRect();
    expect(b.right).toBeLessThanOrEqual(x);
    expect(b.bottom).toBeLessThanOrEqual(y + 1);
  });

  it('stays open when the release closes it (Firefox, Safari), and says it opened once', async () => {
    const onOpenChange = vi.fn();
    render(<Area onOpenChange={onOpenChange} />, root);
    area().dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: 50, clientY: 60 }));
    await settle();
    // What those browsers do just before they send pointerup.
    box().hidePopover();
    area().dispatchEvent(new PointerEvent('pointerup', { bubbles: true, button: 2 }));
    await settle();
    expect(isOpen(box())).toBe(true);
    expect(document.activeElement).toBe(box());
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('a scroll closes it', async () => {
    render(<Area />, root);
    await at(50, 60);
    await settle();
    window.dispatchEvent(new Event('scroll'));
    await settle();
    expect(isOpen(box())).toBe(false);
  });

  it('onBeforeOpen: false leaves the native menu', async () => {
    render(<Area onBeforeOpen={() => false} />, root);
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 });
    row().dispatchEvent(event);
    await settle();
    expect(event.defaultPrevented).toBe(false);
    expect(isOpen(box())).toBe(false);
  });

  it('around a Tree: the row under the pointer gives its id', async () => {
    const seen = vi.fn();
    render(
      <Menu
        openOn="contextmenu"
        aria-label="Folder actions"
        trigger={<Tree items={[{ id: 'f-1', label: 'Finance' }]} />}
        onBeforeOpen={(el) => seen(el.closest<HTMLElement>('[data-item]')?.dataset.item)}
      >
        <MenuItem>New folder</MenuItem>
      </Menu>,
      root,
    );
    await userEvent.click(page.getByRole('button', { name: 'Finance' }), { button: 'right' });
    await settle();
    expect(seen).toHaveBeenCalledExactlyOnceWith('f-1');
  });
});

describe('Popover', () => {
  const box = (): HTMLElement => document.querySelector('.b-popover')!;
  const filter = (): HTMLElement => page.getByRole('button', { name: 'Filter' }).element() as HTMLElement;

  it('opens on click, focus stays on the button, Tab goes in', async () => {
    render(
      <Popover trigger={<Button>Filter</Button>} label="Filter files">
        <button type="button">Apply</button>
      </Popover>,
      root,
    );
    expect(box().getAttribute('role')).toBe('dialog');
    expect(filter().getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(filter());
    await settle();
    expect(isOpen(box())).toBe(true);
    expect(filter().getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(filter());
    await userEvent.keyboard('{Tab}');
    expect(focused()).toBe('Apply');
    await userEvent.keyboard('{Escape}');
    await settle();
    expect(isOpen(box())).toBe(false);
    expect(document.activeElement).toBe(filter());
  });

  it('controlled: the app closes it from inside', async () => {
    const onOpenChange = vi.fn();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <Popover
          trigger={<Button>Filter</Button>}
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
        >
          <button type="button" onClick={() => setOpen(false)}>
            Apply
          </button>
        </Popover>
      );
    }
    render(<Controlled />, root);
    await userEvent.click(filter());
    await settle();
    expect(isOpen(box())).toBe(true);
    expect(box().getAttribute('aria-labelledby')).toBe(filter().id);
    await userEvent.click(page.getByRole('button', { name: 'Apply' }));
    await settle();
    expect(isOpen(box())).toBe(false);
    expect(document.activeElement).toBe(filter());
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });
});
