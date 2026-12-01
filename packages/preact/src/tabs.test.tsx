import '@beastui/css/beastui.css';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Tab, TabList, TabPanel, Tabs } from './tabs';

const root = document.body.appendChild(document.createElement('div'));
afterEach(() => {
  render(null, root);
  root.removeAttribute('dir');
});

type View = 'files' | 'activity' | 'settings';

/** Three tabs, uncontrolled unless `value` is given. */
function Project({
  onChange,
  activation,
  disabled,
  keepMounted,
}: {
  onChange?: (value: View) => void;
  activation?: 'automatic' | 'manual';
  disabled?: View;
  keepMounted?: boolean;
}) {
  return (
    <Tabs defaultValue="files" onChange={onChange} activation={activation}>
      <TabList label="Project">
        <Tab value="files">Files</Tab>
        <Tab value="activity" disabled={disabled === 'activity'}>
          Activity
        </Tab>
        <Tab value="settings">Settings</Tab>
      </TabList>
      <TabPanel value="files">File list</TabPanel>
      <TabPanel value="activity">Activity log</TabPanel>
      <TabPanel value="settings" keepMounted={keepMounted}>
        <input aria-label="Project name" />
      </TabPanel>
    </Tabs>
  );
}

const list = (): HTMLDivElement => root.querySelector('.b-tabs')!;
const tab = (name: string) => page.getByRole('tab', { name });
const focused = (name: string): void => expect(document.activeElement).toBe(tab(name).element());

describe('Tabs', () => {
  it('ties each tab to its panel, both ways', () => {
    render(<Project />, root);
    expect(page.getByRole('tablist', { name: 'Project' }).element()).toBe(list());
    const files = tab('Files').element();
    const panel = document.getElementById(files.getAttribute('aria-controls')!)!;
    expect(panel.getAttribute('role')).toBe('tabpanel');
    expect(panel.getAttribute('aria-labelledby')).toBe(files.id);
    expect(page.getByRole('tabpanel', { name: 'Files' }).element()).toBe(panel);
    expect(files.getAttribute('aria-selected')).toBe('true');
    expect(tab('Activity').element().getAttribute('aria-selected')).toBe('false');
  });

  it('shows only the selected panel; the others stay in the page, hidden and empty', async () => {
    render(<Project />, root);
    const panels = [...root.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
    expect(panels.map((p) => p.hidden)).toEqual([false, true, true]);
    expect(panels[1]!.textContent).toBe('');
    await userEvent.click(tab('Activity'));
    expect(panels.map((p) => p.hidden)).toEqual([true, false, true]);
    expect(panels[0]!.textContent).toBe('');
    expect(panels[1]!.textContent).toBe('Activity log');
  });

  it('keeps a keepMounted panel, and what was typed in it', async () => {
    render(<Project keepMounted />, root);
    await userEvent.click(tab('Settings'));
    await userEvent.type(page.getByRole('textbox', { name: 'Project name' }), 'Website');
    await userEvent.click(tab('Files'));
    expect(root.querySelector('input')!.value).toBe('Website');
    await userEvent.click(tab('Settings'));
    expect(root.querySelector('input')!.value).toBe('Website');
  });

  it('is one tab stop; arrows select, wrapping; Home and End go to the ends', async () => {
    const onChange = vi.fn();
    render(
      <>
        <button type="button">before</button>
        <Project onChange={onChange} />
      </>,
      root,
    );
    page.getByRole('button', { name: 'before' }).element().focus();
    await userEvent.keyboard('{Tab}');
    focused('Files');
    await userEvent.keyboard('{ArrowRight}');
    focused('Activity');
    expect(onChange).toHaveBeenLastCalledWith('activity');
    await userEvent.keyboard('{End}');
    focused('Settings');
    await userEvent.keyboard('{ArrowRight}');
    focused('Files');
    await userEvent.keyboard('{ArrowLeft}');
    focused('Settings');
    await userEvent.keyboard('{Home}');
    focused('Files');
    // Tab leaves the list for the panel.
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(page.getByRole('tabpanel').element());
  });

  it('turns the arrows round right to left', async () => {
    root.dir = 'rtl';
    render(<Project />, root);
    tab('Files').element().focus();
    await userEvent.keyboard('{ArrowLeft}');
    focused('Activity');
  });

  it('manual: the arrows move focus, Enter selects', async () => {
    const onChange = vi.fn();
    render(<Project activation="manual" onChange={onChange} />, root);
    tab('Files').element().focus();
    await userEvent.keyboard('{ArrowRight}');
    focused('Activity');
    expect(onChange).not.toHaveBeenCalled();
    expect(tab('Files').element().getAttribute('aria-selected')).toBe('true');
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('activity');
    expect(tab('Activity').element().getAttribute('aria-selected')).toBe('true');
  });

  it('skips a disabled tab', async () => {
    const onChange = vi.fn();
    render(<Project disabled="activity" onChange={onChange} />, root);
    tab('Files').element().focus();
    await userEvent.keyboard('{ArrowRight}');
    focused('Settings');
    await userEvent.click(tab('Activity'), { force: true });
    expect(onChange).toHaveBeenLastCalledWith('settings');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('controlled: shows the value it is given and reports picks', async () => {
    const onChange = vi.fn();
    function Owner() {
      const [view, setView] = useState<View>('settings');
      return (
        <Tabs
          value={view}
          onChange={(next) => {
            setView(next);
            onChange(next);
          }}
        >
          <TabList label="Project">
            <Tab value="files">Files</Tab>
            <Tab value="settings">Settings</Tab>
          </TabList>
        </Tabs>
      );
    }
    render(<Owner />, root);
    expect(tab('Settings').element().getAttribute('aria-selected')).toBe('true');
    await userEvent.click(tab('Files'));
    expect(onChange).toHaveBeenCalledWith('files');
    expect(tab('Files').element().getAttribute('aria-selected')).toBe('true');
  });

  it('places the mark under the selected tab; slides on a pick, jumps when the app sets it', async () => {
    const view = (value: View) => (
      <Tabs value={value} onChange={() => {}}>
        <TabList label="Project">
          <Tab value="files">Files</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>
      </Tabs>
    );
    render(view('files'), root);
    expect(list().hasAttribute('data-mark')).toBe(true);
    render(view('settings'), root);
    expect(list().hasAttribute('data-jump')).toBe(true);
    expect(list().style.getPropertyValue('--b-tabs-x')).toBe(`${(tab('Settings').element() as HTMLElement).offsetLeft}px`);
    render(null, root);
    render(<Project />, root);
    await userEvent.click(tab('Settings'));
    await new Promise(requestAnimationFrame);
    expect(list().hasAttribute('data-jump')).toBe(false);
    const settings = tab('Settings').element() as HTMLElement;
    expect(list().style.getPropertyValue('--b-tabs-x')).toBe(`${settings.offsetLeft}px`);
    expect(list().style.getPropertyValue('--b-tabs-w')).toBe(`${settings.offsetWidth}px`);
  });

  it('scrolls a narrow list to the selected tab, not the page', () => {
    root.style.width = '120px';
    render(
      <Tabs defaultValue="settings">
        <TabList label="Project">
          <Tab value="files">Files</Tab>
          <Tab value="activity">Activity</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>
      </Tabs>,
      root,
    );
    const settings = tab('Settings').element() as HTMLElement;
    expect(list().scrollLeft).toBeGreaterThan(0);
    expect(settings.offsetLeft + settings.offsetWidth).toBeLessThanOrEqual(list().scrollLeft + list().clientWidth);
    root.style.width = '';
  });

  it('gives ids that survive values with spaces', () => {
    render(
      <Tabs defaultValue="Date added">
        <TabList label="Sort">
          <Tab value="Date added">Date added</Tab>
        </TabList>
        <TabPanel value="Date added">x</TabPanel>
      </Tabs>,
      root,
    );
    const id = tab('Date added').element().getAttribute('aria-controls')!;
    expect(id).not.toContain(' ');
    expect(document.getElementById(id)).not.toBeNull();
  });

  it('playful: the selected pill keeps light text under the pointer; a nested core theme keeps the line', async () => {
    root.dataset.theme = 'playful';
    render(
      <>
        <Project />
        <div data-theme="core">
          <Tabs defaultValue="a">
            <TabList label="Nested">
              <Tab value="a">A</Tab>
            </TabList>
          </Tabs>
        </div>
      </>,
      root,
    );
    await userEvent.hover(tab('Files'));
    const files = tab('Files').element();
    const ink = getComputedStyle(root).getPropertyValue('--b-color-on-ink').trim();
    const probe = document.body.appendChild(document.createElement('i'));
    probe.style.color = ink;
    expect(getComputedStyle(files).color).toBe(getComputedStyle(probe).color);
    probe.remove();
    const [pills, nested] = [...root.querySelectorAll<HTMLElement>('.b-tabs')];
    expect(getComputedStyle(pills!).backgroundImage).toBe('none');
    expect(getComputedStyle(nested!).backgroundImage).not.toBe('none');
    delete root.dataset.theme;
  });
});
