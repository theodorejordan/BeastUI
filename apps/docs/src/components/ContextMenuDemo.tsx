/** Folders with a right-click menu, and a line that says what was chosen, on which one. */
import { Menu, MenuItem, MenuSeparator, Tree, type TreeItem } from '@beastui/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';

const FOLDERS: TreeItem[] = [
  {
    id: 'Projects',
    label: 'Projects',
    children: [
      { id: 'Website', label: 'Website' },
      { id: 'App', label: 'App' },
    ],
  },
  { id: 'Finance', label: 'Finance' },
  { id: 'Travel', label: 'Travel' },
];

export default function ContextMenuDemo(): JSX.Element {
  const [selected, setSelected] = useState<string | null>(null);
  const [folder, setFolder] = useState('');
  const [last, setLast] = useState('Nothing yet');
  const run = (action: string) => () => setLast(`${action}, ${folder}`);
  return (
    <div style={{ display: 'grid', gap: 'var(--b-space-4)' }}>
      <div class="docs-panel">
        <Menu
          openOn="contextmenu"
          aria-label="Folder actions"
          trigger={
            <Tree items={FOLDERS} aria-label="Folders" selected={selected} onSelect={setSelected} defaultOpen={['Projects']} />
          }
          onBeforeOpen={(target) => {
            const row = target.closest<HTMLElement>('[data-item]');
            if (!row) return false;
            setFolder(row.dataset.item!);
          }}
        >
          <MenuItem onSelect={run('New folder')}>New folder</MenuItem>
          <MenuItem onSelect={run('Rename')}>Rename</MenuItem>
          <MenuSeparator />
          <MenuItem tone="danger" onSelect={run('Delete')}>
            Delete
          </MenuItem>
        </Menu>
      </div>
      <span style={{ color: 'var(--b-color-text-muted)' }} aria-live="polite">
        Last action: {last}
      </span>
    </div>
  );
}
