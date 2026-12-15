/** Export a folder: the file list is veiled while the job runs, the button above stays usable. */
import { Button, Progress, Veil } from '@beastui/preact';
import type { JSX } from 'preact';
import { useEffect, useState } from 'preact/hooks';

const FILES = ['Budget 2027.xlsx', 'Contract.pdf', 'Logo.svg', 'Invoices.csv', 'Team photo.jpg', 'Notes.md', 'Brand guidelines.pdf'];

function UnknownLength(): JSX.Element {
  // A job with no way to say how far it is: the card holds a title and nothing else.
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setBusy(false), 3000);
    return () => clearTimeout(t);
  }, [busy]);
  return (
    <div style={{ width: '100%', display: 'grid', gap: 'var(--b-gap-field)' }}>
      <div>
        <Button onClick={() => setBusy(true)} disabled={busy}>
          Sync
        </Button>
      </div>
      <Veil busy={busy} delay title="Syncing the list…">
        <table class="b-table">
          <thead>
            <tr>
              <th data-grow>Name</th>
              <th>Owner</th>
            </tr>
          </thead>
          <tbody>
            {FILES.slice(0, 4).map((name) => (
              <tr key={name}>
                <td data-grow>{name}</td>
                <td>Alex</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Veil>
    </div>
  );
}

export default function VeilDemo({ variant }: { variant?: 'unknown' }): JSX.Element {
  return variant === 'unknown' ? <UnknownLength /> : <ExportDemo />;
}

function ExportDemo(): JSX.Element {
  // null = no job; otherwise how many files are done.
  const [done, setDone] = useState<number | null>(null);
  const [last, setLast] = useState<string | null>(null);
  const busy = done !== null;

  useEffect(() => {
    if (done === null) return;
    if (done === FILES.length) {
      setDone(null);
      setLast('Exported 7 files');
      return;
    }
    const t = setTimeout(() => setDone(done + 1), 700);
    return () => clearTimeout(t);
  }, [done]);

  const start = (): void => {
    setLast(null);
    setDone(0);
  };
  const cancel = (): void => {
    setDone(null);
    setLast('Export cancelled');
  };

  return (
    <div style={{ width: '100%', display: 'grid', gap: 'var(--b-gap-field)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--b-gap-inline)' }}>
        <Button onClick={busy ? cancel : start}>{busy ? 'Cancel export' : 'Export folder'}</Button>
        {last && <span style={{ color: 'var(--b-color-text-muted)' }}>{last}</span>}
      </div>
      <Veil
        busy={busy}
        delay
        title="Exporting"
        content={
          <>
            <Progress aria-label="Exporting" value={done ?? 0} max={FILES.length} valueText={`${done} of ${FILES.length} files`} />
            <p>
              {done} of {FILES.length} · {FILES[done ?? 0]}
            </p>
          </>
        }
        actions={<Button onClick={cancel}>Cancel</Button>}
      >
        <table class="b-table">
          <thead>
            <tr>
              <th data-grow>Name</th>
              <th>Owner</th>
            </tr>
          </thead>
          <tbody>
            {FILES.map((name) => (
              <tr key={name}>
                <td data-grow>{name}</td>
                <td>Alex</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Veil>
    </div>
  );
}
