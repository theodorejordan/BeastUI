/** The Preact component, live: a percentage, and a slider with few steps. */
import { NumberInput, Slider } from '@beastui/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';

export default function SliderDemo({ variant }: { variant?: 'paired' | 'disabled' }): JSX.Element {
  const [quality, setQuality] = useState(80);
  const [volume, setVolume] = useState(60);
  const [zoom, setZoom] = useState<number | null>(100);

  if (variant === 'paired')
    return (
      <div style={{ display: 'flex', alignItems: 'end', gap: 'var(--b-gap-inline)', width: '440px', maxWidth: '100%' }}>
        <div style={{ flex: 1 }}>
          <Slider label="Zoom" value={zoom ?? 100} onChange={setZoom} min={25} max={400} step={25} showValue={false} />
        </div>
        <NumberInput aria-label="Zoom, in percent" value={zoom} onChange={setZoom} min={25} max={400} step={25} unit="%" />
      </div>
    );
  if (variant === 'disabled')
    return (
      <div style={{ width: '280px', maxWidth: '100%' }}>
        <Slider label="Image quality" value={80} onChange={() => {}} format={(v) => `${v}%`} disabled />
      </div>
    );
  return (
    <div style={{ display: 'grid', gap: 'var(--b-gap-group)', width: '280px', maxWidth: '100%' }}>
      <Slider label="Image quality" value={quality} onChange={setQuality} format={(v) => `${v}%`} />
      <Slider label="Preview volume" value={volume} onChange={setVolume} step={10} format={(v) => `${v}%`} />
    </div>
  );
}
