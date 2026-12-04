/**
 * The theme goes on the demos only (data-theme on each .docs-demo__stage): the docs' frame stays
 * in core, so the reading doesn't move and only what is compared changes.
 * The mode is the page's: data-mode on <html>, as an app would set it.
 * The choice is remembered in localStorage; inline scripts in the layout apply it before the
 * first paint, so the page never flashes the default theme. The controls are rendered in the
 * browser only, so they open on the saved choice too.
 */
import { SegmentedControl } from '@beastui/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';

const themes = ['core', 'tool', 'playful'] as const;
const modes = ['system', 'light', 'dark'] as const;
type Theme = (typeof themes)[number];
type Mode = (typeof modes)[number];

const title = (word: string): string => word[0]!.toUpperCase() + word.slice(1);
// Each theme's name in its own voice: tool writes its interface lowercase.
const themeOptions = themes.map((value) => ({ value, label: value === 'tool' ? value : title(value) }));
const modeOptions = modes.map((value) => ({ value, label: title(value) }));

// Also read by the inline scripts in layouts/Docs.astro, which use the same stage selector.
const STORAGE_KEY = 'beastui-docs';
const STAGES = '.docs-demo__stage';

function saved(): { theme?: Theme; mode?: Mode } {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') ?? {};
  } catch {
    return {};
  }
}

function apply(theme: Theme, mode: Mode): void {
  const root = document.documentElement;
  // Core is the frame's own theme: a stage in core just takes it from the page.
  for (const stage of document.querySelectorAll<HTMLElement>(STAGES)) {
    if (theme === 'core') delete stage.dataset.theme;
    else stage.dataset.theme = theme;
  }
  if (mode === 'system') delete root.dataset.mode;
  else root.dataset.mode = mode;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, mode }));
  } catch {
    // Storage can be blocked (private window): the choice just won't be remembered.
  }
}

function useChoice(): [Theme, Mode, (next: { theme?: Theme; mode?: Mode }) => void] {
  // Rendered in the browser only (client:only): the first render already has the saved choice,
  // so the control never starts on the default and slides to the real one.
  const [choice, setChoice] = useState(() => {
    const s = saved();
    return {
      theme: s.theme && themes.includes(s.theme) ? s.theme : ('core' as Theme),
      mode: s.mode && modes.includes(s.mode) ? s.mode : ('system' as Mode),
    };
  });

  const pick = (next: { theme?: Theme; mode?: Mode }): void => {
    const t = next.theme ?? choice.theme;
    const m = next.mode ?? choice.mode;
    setChoice({ theme: t, mode: m });
    // A crossfade instead of a jump: the demos' sizes change with the theme. The
    // browser shoots the old page, applies the new theme, and fades one into the other (MDN,
    // View Transition API). No fade without the API, or when the visitor asks for less motion.
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !still) document.startViewTransition(() => apply(t, m));
    else apply(t, m);
  };
  return [choice.theme, choice.mode, pick];
}

/** In the bar, on every page: the mode is the page's. */
export function ModeSwitcher(): JSX.Element {
  const [, mode, pick] = useChoice();
  return (
    <div class="docs-switch">
      <SegmentedControl label="Mode" options={modeOptions} value={mode} onChange={(m) => pick({ mode: m })} />
    </div>
  );
}

/** Above the hero demo of a component page: the theme only changes the demos. */
export function ThemePicker(): JSX.Element {
  const [theme, , pick] = useChoice();
  return (
    <div class="docs-switch docs-switch--theme">
      <SegmentedControl label="Theme" options={themeOptions} value={theme} onChange={(t) => pick({ theme: t })} />
    </div>
  );
}
