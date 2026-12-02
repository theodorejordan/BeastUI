/** The Preact component, live: a count with bounds, and a size with a unit and a bigger step. */
import { Field, NumberInput } from '@beastui/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';

export default function NumberInputDemo({ variant }: { variant?: 'decimal' | 'disabled' }): JSX.Element {
  const [copies, setCopies] = useState<number | null>(2);
  const [limit, setLimit] = useState<number | null>(25);
  const [ratio, setRatio] = useState<number | null>(1.5);

  if (variant === 'decimal')
    return (
      <Field label="Line spacing" hint="From 1 to 3.">
        <NumberInput value={ratio} onChange={setRatio} min={1} max={3} step={0.1} />
      </Field>
    );
  if (variant === 'disabled')
    return (
      <Field label="Copies">
        <NumberInput value={2} onChange={() => {}} disabled />
      </Field>
    );
  return (
    <div style={{ display: 'grid', gap: 'var(--b-gap-group)' }}>
      <Field label="Copies" hint="From 1 to 20.">
        <NumberInput value={copies} onChange={setCopies} min={1} max={20} />
      </Field>
      <Field label="Upload limit" hint="Up to 1024 MB.">
        <NumberInput value={limit} onChange={setLimit} min={0} max={1024} step={5} unit="MB" />
      </Field>
    </div>
  );
}
