/** A file's details in a drawer: longer content beside the list it came from. */
import { Button, Drawer, ModalBody, ModalFooter, ModalHeader } from '@beastui/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';

const details: [string, string][] = [
  ['Kind', 'PDF document'],
  ['Size', '2.4 MB'],
  ['Folder', 'Projects/Website'],
  ['Modified', 'Yesterday, 18:02'],
  ['Shared with', '3 people'],
];

const folders = ['All files', 'Shared with me', 'Recent', 'Trash'];

export default function DrawerDemo({ variant }: { variant?: 'start' }): JSX.Element {
  return variant === 'start' ? <NavDrawer /> : <DetailsDrawer />;
}

function NavDrawer(): JSX.Element {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setMenuOpen(true)}>Menu</Button>
      <Drawer open={menuOpen} side="start" onClose={() => setMenuOpen(false)}>
        <ModalHeader>Files</ModalHeader>
        <ModalBody>
          <nav aria-label="Folders">
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 'var(--b-gap-inline)' }}>
              {folders.map((name) => (
                <li key={name}>
                  <Button variant="quiet" onClick={() => setMenuOpen(false)}>
                    {name}
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
        </ModalBody>
      </Drawer>
    </>
  );
}

function DetailsDrawer(): JSX.Element {
  // The side is kept after closing, so a drawer slides out the way it came in.
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<'start' | 'end'>('end');
  const show = (from: 'start' | 'end'): void => {
    setSide(from);
    setOpen(true);
  };
  return (
    <>
      <Button onClick={() => show('end')}>Details</Button>
      <Button variant="quiet" onClick={() => show('start')}>
        From the start edge
      </Button>
      <Drawer open={open} side={side} onClose={() => setOpen(false)} divided>
        <ModalHeader>Contract.pdf</ModalHeader>
        <ModalBody>
          <dl class="docs-props">
            {details.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </ModalBody>
        <ModalFooter>
          <Button onClick={() => setOpen(false)}>Close</Button>
          <Button variant="primary">Download</Button>
        </ModalFooter>
      </Drawer>
    </>
  );
}
