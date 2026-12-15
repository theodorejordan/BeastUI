/**
 * The theme goes on the demos only (data-theme on each .docs-demo__stage): the docs' frame stays
 * in core, so the reading doesn't move and only what is compared changes.
 * The mode is the page's: data-mode on <html>, as an app would set it.
 * The choice is remembered in localStorage; inline scripts in the layout apply it before the
 * first paint, so the page never flashes the default theme. The controls are rendered on the
 * server too, on the defaults, so they are in the bar from the first frame; an inline script puts
 * the saved choice on them before that frame, and the islands take over once loaded.
 */
import { SegmentedControl, Select } from '@beastui/preact';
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
// The demos, and the home's mosaic tiles (data-demo-stage), which are demos without code.
const STAGES = '.docs-demo__stage, [data-demo-stage]';

/** A demo block and its tabs take the demo theme's roundness (the rest of their frame stays
 * core): read from its stage, which carries the theme. Same as the inline script in Docs.astro. */
function roundDemos(): void {
  for (const demo of document.querySelectorAll<HTMLElement>('.docs-demo')) {
    const stage = demo.querySelector('.docs-demo__stage');
    if (stage) demo.style.setProperty('--docs-demo-r', getComputedStyle(stage).getPropertyValue('--b-radius-3'));
  }
}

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
  roundDemos();
  if (mode === 'system') delete root.dataset.mode;
  else root.dataset.mode = mode;
}

function store(theme: Theme, mode: Mode): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, mode }));
  } catch {
    // Storage can be blocked (private window): the choice just won't be remembered.
  }
}

function useChoice(): [Theme, Mode, (next: { theme?: Theme; mode?: Mode }) => void] {
  // On the server there is no storage (saved() gives {}): the HTML has the defaults, which the
  // layout's inline script corrects before the first paint. In the browser the first render
  // already has the saved choice, the same as the DOM, so the control never slides to it.
  const [choice, setChoice] = useState(() => {
    const s = saved();
    return {
      theme: s.theme && themes.includes(s.theme) ? s.theme : ('core' as Theme),
      mode: s.mode && modes.includes(s.mode) ? s.mode : ('system' as Mode),
    };
  });

  const pick = (next: { theme?: Theme; mode?: Mode }): void => {
    // The mode and the theme are two islands, each with its own state: the value this control
    // doesn't set is read from storage, where the other one last wrote it, not from this state.
    const stored = saved();
    const t = next.theme ?? (stored.theme && themes.includes(stored.theme) ? stored.theme : choice.theme);
    const m = next.mode ?? (stored.mode && modes.includes(stored.mode) ? stored.mode : choice.mode);
    setChoice({ theme: t, mode: m });
    // Stored now, not in the transition's callback, which runs later: the other control may
    // read it before then.
    store(t, m);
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

/** In the bar, on every page: the theme of the demos. The frame stays in core, so the label
 * says what it changes. A native select: three choices, and room left in the bar. */
export function ThemeSelect(): JSX.Element {
  const [theme, , pick] = useChoice();
  return (
    <div class="docs-theme" data-test-docs-bar-theme>
      <label for="docs-theme">Demo theme</label>
      <Select id="docs-theme" options={themeOptions} value={theme} onChange={(t) => pick({ theme: t })} />
    </div>
  );
}
