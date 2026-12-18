import '@beastui/css/beastui.css';
import { render } from 'preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Button } from './button';
import { Menu, MenuGroup, MenuItem } from './menu';
import { Popover } from './popover';
import { Tab, TabList, TabPanel, Tabs } from './tabs';
import { Tooltip } from './tooltip';

const root = document.body.appendChild(document.createElement('div'));
afterEach(() => render(null, root));

const find = (key: string): HTMLElement | null => root.querySelector(`[data-test-${key}]`);

describe('rest props reach the element, so a test can target it', () => {
  it('Tabs: Tab, TabList and TabPanel', () => {
    render(
      <Tabs defaultValue="files">
        <TabList label="Project" data-test-list="" aria-describedby="help">
          <Tab value="files" data-test-tab="">
            Files
          </Tab>
        </TabList>
        <TabPanel value="files" data-test-panel="">
          List
        </TabPanel>
      </Tabs>,
      root,
    );
    expect(find('list')?.getAttribute('role')).toBe('tablist');
    expect(find('list')?.getAttribute('aria-describedby')).toBe('help');
    expect(find('tab')?.getAttribute('role')).toBe('tab');
    expect(find('panel')?.getAttribute('role')).toBe('tabpanel');
  });

  it('Menu: the box, an item and a group; an id of your own names the box', () => {
    render(
      <Menu trigger={<Button>More</Button>} id="actions" data-test-menu="">
        <MenuGroup label="File" data-test-group="">
          <MenuItem data-test-item="">Rename</MenuItem>
        </MenuGroup>
      </Menu>,
      root,
    );
    expect(find('menu')?.id).toBe('actions');
    expect(root.querySelector('button')?.getAttribute('aria-controls')).toBe('actions');
    expect(find('group')?.getAttribute('role')).toBe('group');
    expect(find('item')?.getAttribute('role')).toBe('menuitem');
  });

  it('Popover: the box, with its own id', () => {
    render(
      <Popover trigger={<Button>Filter</Button>} id="filter" data-test-popover="">
        Content
      </Popover>,
      root,
    );
    expect(find('popover')?.id).toBe('filter');
    expect(root.querySelector('button')?.getAttribute('aria-controls')).toBe('filter');
  });

  it('Tooltip: the box, with its own id that the child describes itself by', () => {
    render(
      <Tooltip content="Download" id="tip" data-test-tooltip="">
        <Button>Save</Button>
      </Tooltip>,
      root,
    );
    expect(find('tooltip')?.id).toBe('tip');
    expect(root.querySelector('button')?.getAttribute('aria-describedby')).toBe('tip');
  });
});

describe('Button tone', () => {
  it('danger sets data-tone, by default there is none', () => {
    render(
      <>
        <Button tone="danger">Delete</Button>
        <Button>Save</Button>
      </>,
      root,
    );
    const [danger, plain] = [...root.querySelectorAll('button')];
    expect(danger!.dataset.tone).toBe('danger');
    expect(plain!.hasAttribute('data-tone')).toBe(false);
  });
});
