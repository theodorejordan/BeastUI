/*
 * Every colour pair BeastUI relies on must meet its WCAG ratio, in every theme and mode
 * (decision 0009). Text needs 4.5:1; borders, focus rings and other UI shapes need 3:1
 * (WCAG 2.2, SC 1.4.3 and 1.4.11). Computed from the live tokens.
 *
 * Disabled controls are not listed: WCAG exempts inactive components from contrast.
 */
import '../src/beastui.css';
import { describe, expect, it } from 'vitest';

type Pair = { what: string; fg: string; bg: string; min: number };

const v = (token: string): string => `var(--b-color-${token})`;

const PAIRS: Pair[] = [
  { what: 'Text', fg: v('text'), bg: v('surface'), min: 4.5 },
  { what: 'Text on a card', fg: v('text'), bg: v('surface-card'), min: 4.5 },
  { what: 'Muted text', fg: v('text-muted'), bg: v('surface'), min: 4.5 },
  { what: 'Muted text on raised', fg: v('text-muted'), bg: v('surface-raised'), min: 4.5 },
  { what: 'Group label on raised (menu, select)', fg: v('text-label'), bg: v('surface-raised'), min: 4.5 },
  { what: 'Primary button label', fg: v('on-accent'), bg: v('accent'), min: 4.5 },
  {
    what: 'Primary button label, hovered',
    fg: v('on-accent'),
    bg: `color-mix(in srgb, ${v('accent')} 84%, ${v('surface')})`,
    min: 4.5,
  },
  { what: 'Danger text', fg: v('danger'), bg: v('surface'), min: 4.5 },
  { what: 'Danger text on raised', fg: v('danger'), bg: v('surface-raised'), min: 4.5 },
  { what: 'Interactive border', fg: v('border-strong'), bg: v('surface'), min: 3 },
  { what: 'Interactive border on raised', fg: v('border-strong'), bg: v('surface-raised'), min: 3 },
  { what: 'Field border on a card ground', fg: v('border-strong'), bg: v('surface-card'), min: 3 },
  { what: 'Field text and placeholder', fg: v('text-muted'), bg: v('surface-card'), min: 4.5 },
  { what: 'Field error', fg: v('danger'), bg: v('surface-card'), min: 4.5 },
  { what: 'Checkbox mark', fg: v('on-accent'), bg: v('accent'), min: 3 },
  { what: 'Accent fill (switch, slider, progress)', fg: v('accent'), bg: v('surface'), min: 3 },
  { what: 'Accent fill on a card ground', fg: v('accent'), bg: v('surface-card'), min: 3 },
  { what: 'Selected tab mark (signal)', fg: v('signal'), bg: v('surface'), min: 3 },
  { what: 'Selected tab mark on a card ground', fg: v('signal'), bg: v('surface-card'), min: 3 },
  // Tags: ink on a tint, over each ground a row can have.
  ...(['surface', 'surface-raised', 'surface-card'] as const).map((ground) => ({
    what: `Tag on ${ground}`,
    fg: v('text'),
    bg: `color-mix(in srgb, ${v('text')} 8%, ${v(ground)})`,
    min: 4.5,
  })),
  // Hover tint (--b-color-hover), once and stacked twice (a control hovered on a hovered row).
  // A hovered control shows full ink; muted text only sits on the single tint (a hovered row).
  // The danger hover is the same tint in red.
  ...(['surface', 'surface-raised', 'surface-card'] as const).flatMap((ground) => {
    const once = `color-mix(in srgb, ${v('text')} 6%, ${v(ground)})`;
    const twice = `color-mix(in srgb, ${v('text')} 6%, ${once})`;
    const red = (under: string): string => `color-mix(in srgb, ${v('danger')} 8%, ${under})`;
    return [
      { what: `Muted text on a hovered row, ${ground}`, fg: v('text-muted'), bg: once, min: 4.5 },
      { what: `Hovered control on a hovered row, ${ground}`, fg: v('text'), bg: twice, min: 4.5 },
      { what: `Selected row edge, ${ground}`, fg: v('text'), bg: once, min: 3 },
      { what: `Danger text on a hovered row, ${ground}`, fg: v('danger'), bg: once, min: 4.5 },
      { what: `Danger button label, hovered, ${ground}`, fg: v('danger'), bg: red(v(ground)), min: 4.5 },
      { what: `Danger button, hovered on a hovered row, ${ground}`, fg: v('danger'), bg: red(once), min: 4.5 },
    ];
  }),
  { what: 'Warn tag label', fg: v('on-warning'), bg: v('warning'), min: 4.5 },
  // Alert: ink on its tint (as a tag), and the danger alert's red title and ink text on the
  // same tint in red, over each ground an alert can sit on.
  ...(['surface', 'surface-raised', 'surface-card'] as const).flatMap((ground) => {
    const red = `color-mix(in srgb, ${v('danger')} 8%, ${v(ground)})`;
    return [
      { what: `Danger alert title, ${ground}`, fg: v('danger'), bg: red, min: 4.5 },
      { what: `Danger alert text, ${ground}`, fg: v('text'), bg: red, min: 4.5 },
      {
        what: `Warning alert title and icon, ${ground}`,
        fg: v('warning-text'),
        bg: `color-mix(in srgb, ${v('warning')} 24%, ${v(ground)})`,
        min: 4.5,
      },
      {
        what: `Warning alert text, ${ground}`,
        fg: v('text'),
        bg: `color-mix(in srgb, ${v('warning')} 24%, ${v(ground)})`,
        min: 4.5,
      },
    ];
  }),
  { what: 'Focus ring', fg: v('focus'), bg: v('surface'), min: 3 },
];

const canvas = document.createElement('canvas');
canvas.width = canvas.height = 1;
const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

/** The browser resolves the value (light-dark(), color-mix(), alpha) to a plain colour. */
function resolve(value: string): string {
  const probe = document.createElement('span');
  probe.style.color = value;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

/** Paints fg over bg on a 1px canvas, so a translucent colour is measured as it is seen. */
function paint(fg: string, bg: string): [number, number, number] {
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1, 1);
  ctx.fillStyle = fg;
  ctx.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

// WCAG 2.x relative luminance: https://www.w3.org/TR/WCAG22/#dfn-relative-luminance
function luminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number): number => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function ratio(fg: string, bg: string): number {
  // The page ground is the surface: a translucent background sits on it.
  const ground = paint(resolve(v('surface')), 'white');
  const back = paint(resolve(bg), `rgb(${ground.join(',')})`);
  const front = paint(resolve(fg), `rgb(${back.join(',')})`);
  const [l1, l2] = [luminance(front), luminance(back)].sort((a, b) => b - a) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
}

const THEMES = ['core', 'tool', 'playful'] as const;
const MODES = ['light', 'dark'] as const;

describe.each(THEMES.flatMap((theme) => MODES.map((mode) => ({ theme, mode }))))('$theme, $mode', ({ theme, mode }) => {
  it.each(PAIRS)('$what reaches $min:1', ({ fg, bg, min }) => {
    const root = document.documentElement;
    if (theme === 'core') delete root.dataset.theme;
    else root.dataset.theme = theme;
    root.dataset.mode = mode;
    const value = ratio(fg, bg);
    expect(value, `${value.toFixed(2)}:1`).toBeGreaterThanOrEqual(min);
  });
});
