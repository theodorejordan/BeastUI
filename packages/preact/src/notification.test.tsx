import '@beastui/css/beastui.css';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Button } from './button';
import { Modal } from './modal';
import { Notifications, dismiss, notify } from './notification';

const root = document.body.appendChild(document.createElement('div'));
afterEach(() => {
  dismiss();
  render(null, root);
});

const region = (): HTMLElement => document.querySelector('.b-notifications')!;
const shown = (): string[] =>
  [...document.querySelectorAll('.b-notification:not([data-leaving]) .b-alert-description')].map((n) => n.textContent!);
const settle = (): Promise<void> =>
  expect.poll(() => document.querySelectorAll('.b-notification[data-leaving]').length).toBe(0);
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

describe('Notifications', () => {
  it('mounts an open region with its two live regions, empty, before any news', () => {
    render(<Notifications />, root);
    expect(region().matches(':popover-open')).toBe(true);
    expect(region().getAttribute('aria-label')).toBe('Notifications');
    expect(region().dataset.placement).toBe('bottom-end');
    expect(page.getByRole('status').element().textContent).toBe('');
    expect(page.getByRole('alert').element().textContent).toBe('');
  });

  it('shows a notification and copies its text into the live region; an error into role=alert', async () => {
    render(<Notifications />, root);
    notify({ title: 'Link copied', message: 'Anyone with it can view.' });
    await expect.element(page.getByText('Link copied', { exact: true }).first()).toBeVisible();
    expect(page.getByRole('status').element().textContent).toBe('Link copied. Anyone with it can view.');
    notify({ tone: 'danger', message: 'Couldn’t upload Logo.svg' });
    await expect.poll(() => page.getByRole('alert').element().textContent).toBe('Couldn’t upload Logo.svg');
  });

  it('breaks a long word, so the Dismiss button stays on screen', async () => {
    render(<Notifications />, root);
    const path = `/Users/${'averylongfoldername'.repeat(8)}/file.wav`;
    notify({ title: path, message: path, duration: null });
    const close = page.getByRole('button', { name: 'Dismiss' });
    await expect.element(close).toBeVisible();
    expect(close.element().getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
  });

  it('leaves on its own after its duration, error and actions included; null stays', async () => {
    render(<Notifications />, root);
    notify({ message: 'Saved', duration: 60 });
    notify({ tone: 'danger', message: 'Failed', duration: 60 });
    notify({ message: 'Deleted', duration: 60, actions: <Button>Undo</Button> });
    notify({ message: 'Pinned', duration: null });
    await expect.poll(shown).toEqual(['Saved', 'Failed', 'Deleted', 'Pinned']);
    await expect.poll(shown).toEqual(['Pinned']);
    await settle();
    // Its line left the live region with it.
    expect(page.getByRole('status').element().textContent).not.toContain('Saved');
  });

  it('waits while the pointer is on the notifications', async () => {
    render(<Notifications />, root);
    notify({ message: 'Exported', duration: 600 });
    await expect.poll(shown).toEqual(['Exported']);
    await userEvent.hover(page.getByRole('listitem'));
    await wait(900);
    expect(shown()).toEqual(['Exported']);
    await userEvent.unhover(page.getByRole('listitem'));
    await expect.poll(shown).toEqual([]);
  });

  it('the same id replaces the notification', async () => {
    render(<Notifications />, root);
    notify({ id: 'export', message: 'Exporting…', duration: null });
    await expect.poll(shown).toEqual(['Exporting…']);
    notify({ id: 'export', message: 'Exported', duration: null });
    await expect.poll(shown).toEqual(['Exported']);
  });

  it('Dismiss closes it; the focus goes to the next one, then back where it came from', async () => {
    render(
      <>
        <Button>Before</Button>
        <Notifications dismissLabel="Close" />
      </>,
      root,
    );
    notify({ message: 'A', duration: null });
    notify({ message: 'B', duration: null });
    await expect.poll(shown).toEqual(['A', 'B']);
    page.getByRole('button', { name: 'Before' }).element().focus();
    await userEvent.keyboard('{F8}');
    expect(document.activeElement).toBe(region().querySelector('.b-notifications-list'));
    await userEvent.keyboard('{Tab}');
    const closes = page.getByRole('button', { name: 'Close' });
    expect(document.activeElement).toBe(closes.first().element());
    await userEvent.keyboard('{Enter}');
    await expect.poll(shown).toEqual(['B']);
    expect(document.activeElement).toBe(closes.last().element());
    await userEvent.keyboard('{Enter}');
    await expect.poll(shown).toEqual([]);
    expect(document.activeElement).toBe(page.getByRole('button', { name: 'Before' }).element());
  });

  it('an action can close it through the function form', async () => {
    render(<Notifications />, root);
    let undone = false;
    notify({
      message: 'File deleted',
      actions: (close) => (
        <Button
          onClick={() => {
            undone = true;
            close();
          }}
        >
          Undo
        </Button>
      ),
    });
    await userEvent.click(page.getByRole('button', { name: 'Undo' }));
    expect(undone).toBe(true);
    await expect.poll(shown).toEqual([]);
  });

  it('moves inside an open modal, so it stays usable, and comes back after', async () => {
    function App() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <Modal open={open} onClose={() => setOpen(false)} aria-label="Rename file">
            <Button onClick={() => setOpen(false)}>Done</Button>
          </Modal>
          <Notifications />
        </>
      );
    }
    render(<App />, root);
    const dialog = document.querySelector('dialog')!;
    await expect.poll(() => region().parentElement).toBe(dialog);
    expect(region().matches(':popover-open')).toBe(true);
    notify({ message: 'Name taken', actions: (close) => <Button onClick={close}>OK</Button> });
    await userEvent.click(page.getByRole('button', { name: 'OK' }));
    await expect.poll(shown).toEqual([]);
    await userEvent.click(page.getByRole('button', { name: 'Done' }));
    await expect.poll(() => region().parentElement).toBe(document.body);
    expect(region().matches(':popover-open')).toBe(true);
  });
});
