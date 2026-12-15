import '@beastui/css/beastui.css';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Drawer, Modal, ModalBody, ModalFooter, ModalHeader } from './modal';

const root = document.body.appendChild(document.createElement('div'));
afterEach(() => render(null, root));

const dialog = (): HTMLDialogElement => document.querySelector('dialog')!;
const button = (name: string): HTMLElement => page.getByRole('button', { name }).element() as HTMLElement;
// The motion runs to its end only in a real page; here we wait for the 'close' of the native dialog.
const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/** An app that owns the state, the way it will in real use. */
function App(props: { drawer?: boolean; onClose?: () => void; side?: 'start' | 'end'; divided?: boolean }) {
  const [open, setOpen] = useState(false);
  const close = (): void => {
    props.onClose?.();
    setOpen(false);
  };
  const Shell = props.drawer ? Drawer : Modal;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Details
      </button>
      <Shell open={open} onClose={close} side={props.side} divided={props.divided}>
        <ModalHeader data-test-modal-head>Contract.pdf</ModalHeader>
        <ModalBody data-test-modal-body>
          <p>Modified yesterday</p>
        </ModalBody>
        <ModalFooter data-test-modal-foot>
          <button type="button">Save</button>
        </ModalFooter>
      </Shell>
    </>
  );
}

describe('Modal and Drawer', () => {
  it('opens as a modal named by its title, with the focus inside', async () => {
    render(<App />, root);
    await userEvent.click(button('Details'));
    const el = dialog();
    expect(el.open).toBe(true);
    expect(el.matches(':modal')).toBe(true);
    expect(page.getByRole('dialog', { name: 'Contract.pdf' }).element()).toBe(el);
    expect(el.contains(document.activeElement)).toBe(true);
    expect(el.className).toBe('b-modal');
  });

  it('closes on Escape, tells the app, and gives the focus back to the opener', async () => {
    const onClose = vi.fn();
    render(<App onClose={onClose} />, root);
    await userEvent.click(button('Details'));
    await userEvent.keyboard('{Escape}');
    await tick();
    expect(dialog().open).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(button('Details'));
  });

  it('closes with its close button, once', async () => {
    const onClose = vi.fn();
    render(<App onClose={onClose} />, root);
    await userEvent.click(button('Details'));
    await userEvent.click(button('Close'));
    await tick();
    expect(dialog().open).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes on a click on the backdrop, not on a click inside', async () => {
    const onClose = vi.fn();
    render(<App drawer onClose={onClose} />, root);
    await userEvent.click(button('Details'));
    await userEvent.click(page.getByText('Modified yesterday'));
    expect(dialog().open).toBe(true);
    // The drawer is on the right: the left of the screen is backdrop.
    await userEvent.click(dialog(), { position: { x: -50, y: 50 } });
    await tick();
    expect(dialog().open).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('the drawer sits on the end edge by default, on the start edge when asked', async () => {
    render(<App drawer />, root);
    await userEvent.click(button('Details'));
    expect(dialog().className).toBe('b-modal b-drawer');
    // offsetLeft leaves out the slide (translate), which may still be running.
    const right = (el: HTMLElement): number => el.offsetLeft + el.offsetWidth;
    expect(right(dialog())).toBe(document.documentElement.clientWidth);
    render(null, root);
    render(<App drawer side="start" />, root);
    await userEvent.click(button('Details'));
    expect(dialog().dataset.side).toBe('start');
    expect(dialog().offsetLeft).toBe(0);
  });

  it('keeps the head and foot in view: only the body scrolls', async () => {
    render(<App />, root);
    await userEvent.click(button('Details'));
    const body = dialog().querySelector('[data-test-modal-body]')!;
    expect(getComputedStyle(body).overflowY).toBe('auto');
    expect(dialog().querySelector('[data-test-modal-foot]')!.textContent).toBe('Save');
  });

  const pad = (el: Element): string[] => {
    const s = getComputedStyle(el);
    return [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft];
  };
  const part = (name: string): Element => dialog().querySelector(`[data-test-modal-${name}]`)!;

  it('pads every part alike, and two parts are one inset apart', async () => {
    render(<App />, root);
    await userEvent.click(button('Details'));
    expect(pad(part('head'))).toEqual(['16px', '16px', '16px', '16px']);
    expect(pad(part('body'))).toEqual(['0px', '16px', '16px', '16px']);
    expect(pad(part('foot'))).toEqual(['0px', '16px', '16px', '16px']);
    expect(dialog().hasAttribute('data-divided')).toBe(false);
  });

  it('divided, draws a line between the parts with one inset on each side', async () => {
    render(<App divided />, root);
    await userEvent.click(button('Details'));
    expect(dialog().hasAttribute('data-divided')).toBe(true);
    expect(pad(part('body'))).toEqual(['16px', '16px', '16px', '16px']);
    expect(getComputedStyle(part('head')).borderTopWidth).toBe('0px');
    expect(getComputedStyle(part('body')).borderTopWidth).toBe('1px');
    expect(getComputedStyle(part('foot')).borderTopWidth).toBe('1px');
  });

  it('takes content straight in, padded by the box, named by aria-label', async () => {
    render(
      <Modal open onClose={() => {}} aria-label="Preview">
        <p>Just text</p>
      </Modal>,
      root,
    );
    expect(page.getByRole('dialog', { name: 'Preview' }).element()).toBe(dialog());
    expect(dialog().hasAttribute('aria-labelledby')).toBe(false);
    expect(pad(dialog())).toEqual(['16px', '16px', '16px', '16px']);
  });

  it('takes a body alone', async () => {
    render(
      <Modal open onClose={() => {}} aria-label="Preview">
        <ModalBody data-test-modal-body>Just text</ModalBody>
      </Modal>,
      root,
    );
    expect(pad(dialog())).toEqual(['0px', '0px', '0px', '0px']);
    expect(pad(part('body'))).toEqual(['16px', '16px', '16px', '16px']);
  });

  it('unmounted while open, leaves no inert page behind', async () => {
    render(<App />, root);
    await userEvent.click(button('Details'));
    render(null, root);
    expect(document.querySelector(':modal')).toBe(null);
  });
});
