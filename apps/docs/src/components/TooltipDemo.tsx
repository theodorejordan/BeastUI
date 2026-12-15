/** A file toolbar: icon buttons named by their tooltip, and a file name with a description. */
import { Button, Tooltip } from '@beastui/preact';
import type { JSX } from 'preact';

const icon = (d: string): JSX.Element => (
  <svg class="b-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

export default function TooltipDemo({ variant }: { variant?: 'side' | 'description' }): JSX.Element {
  if (variant === 'side')
    return (
      // The toolbar is at the top of its box: a tooltip above it would leave the box, so it opens below.
      <div style={{ width: '100%', border: '1px solid var(--b-color-border-subtle)', borderRadius: 'var(--b-radius-3)' }}>
        <div style={{ display: 'flex', gap: 'var(--b-gap-inline)', padding: 'var(--b-space-2)' }}>
          <Tooltip content="Copy" mode="label" side="bottom">
            <Button variant="quiet" iconOnly aria-label="Copy">
              {icon('M9 9h10v10H9zM5 15V5h10')}
            </Button>
          </Tooltip>
          <Tooltip content="Print" mode="label" side="bottom">
            <Button variant="quiet" iconOnly aria-label="Print">
              {icon('M7 9V4h10v5M7 17H5v-6h14v6h-2M7 14h10v6H7z')}
            </Button>
          </Tooltip>
        </div>
        <p style={{ margin: 0, padding: 'var(--b-space-4)', color: 'var(--b-color-text-muted)' }}>Budget 2027.xlsx</p>
      </div>
    );
  if (variant === 'description')
    return (
      <Tooltip content="Moves it out of the inbox" mode="description">
        <Button>Archive</Button>
      </Tooltip>
    );
  return (
    <div style={{ display: 'flex', gap: 'var(--b-space-2)', alignItems: 'center' }}>
      <Tooltip content="Download" mode="label">
        <Button iconOnly aria-label="Download">
          {icon('M12 4v11M7 10l5 5 5-5M5 20h14')}
        </Button>
      </Tooltip>
      <Tooltip content="Share" mode="label">
        <Button iconOnly aria-label="Share">
          {icon('M12 15V4M7 9l5-5 5 5M5 14v6h14v-6')}
        </Button>
      </Tooltip>
      <Tooltip content="Last synced 2 minutes ago, by the desktop app">
        <Button variant="quiet">Budget 2027.xlsx</Button>
      </Tooltip>
    </div>
  );
}
