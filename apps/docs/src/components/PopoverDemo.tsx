/** A filter: a small form in a popover, closed by its own Apply button (controlled). */
import { Button, Checkbox, Popover } from '@beastui/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';

const KINDS = ['Documents', 'Spreadsheets', 'Images'] as const;
type Kind = (typeof KINDS)[number];

const HIDDEN = ['Legal', 'Photos', 'Drafts'];

export default function PopoverDemo({ variant }: { variant?: 'align' | 'count' }): JSX.Element {
  if (variant === 'align') return <Aligned />;
  if (variant === 'count') return <Behind />;
  return <Filter />;
}

function Aligned(): JSX.Element {
  return (
    // The button is at the right end of the bar: the box lines up with its right edge and grows leftwards.
    <div
      style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 'var(--b-gap-inline)',
        padding: 'var(--b-space-2)',
        border: '1px solid var(--b-color-border-subtle)',
        borderRadius: 'var(--b-radius-3)',
      }}
    >
      <span style={{ paddingInlineStart: 'var(--b-space-2)' }}>Budget 2027.xlsx</span>
      <Popover trigger={<Button>Share</Button>} label="Share file" align="end">
        <p style={{ margin: 0 }}>Shared with 3 people. Anyone with the link can view it.</p>
      </Popover>
    </div>
  );
}

function Behind(): JSX.Element {
  return (
    <div style={{ display: 'flex', gap: 'var(--b-space-2)', alignItems: 'center' }}>
      <span>Logo.svg</span>
      <span class="b-tag">Design</span>
      <Popover trigger={<button class="b-tag" type="button" aria-label="3 more tags">+3</button>} label="More tags">
        <ul style={{ margin: 0, paddingInlineStart: 'var(--b-space-4)' }}>
          {HIDDEN.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </Popover>
    </div>
  );
}

function Filter(): JSX.Element {
  const [open, setOpen] = useState(false);
  const [applied, setApplied] = useState<Kind[]>([...KINDS]);
  const [draft, setDraft] = useState<Kind[]>(applied);

  const toggle = (kind: Kind, on: boolean): void =>
    setDraft(on ? KINDS.filter((k) => k === kind || draft.includes(k)) : draft.filter((k) => k !== kind));

  return (
    <div style={{ display: 'flex', gap: 'var(--b-space-4)', alignItems: 'center' }}>
      <Popover
        trigger={<Button>Filter</Button>}
        label="Filter files"
        open={open}
        onOpenChange={(next) => {
          if (next) setDraft(applied);
          setOpen(next);
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--b-gap-choice)' }}>
          {KINDS.map((kind) => (
            <Checkbox key={kind} checked={draft.includes(kind)} onChange={(on) => toggle(kind, on)}>
              {kind}
            </Checkbox>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--b-gap-inline)', marginBlockStart: 'var(--b-inset-control)' }}>
          <Button variant="quiet" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setApplied(draft);
              setOpen(false);
            }}
          >
            Apply
          </Button>
        </div>
      </Popover>
      <span style={{ color: 'var(--b-color-text-muted)' }} aria-live="polite">
        Showing: {applied.length === KINDS.length ? 'all files' : applied.join(', ') || 'nothing'}
      </span>
    </div>
  );
}
