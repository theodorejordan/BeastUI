/**
 * The theme goes on the demos only (data-theme on each .docs-demo__stage): the docs' frame stays
 * in core, so the reading doesn't move and only what is compared changes.
 * The mode is the page's: data-mode on <html>, as an app would set it.
 * The choice is remembered in localStorage; inline scripts in the layout apply it before the
 * first paint, so the page never flashes the default theme. The controls are rendered on the
 * server too, on the defaults, so they are in the bar from the first frame; an inline script puts
 * the saved choice on them before that frame, and the islands take over once loaded.
 */
import { Button, Popover, RadioGroup, SegmentedControl } from '@beastui/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { STORAGE_KEY, THEMES, type Theme } from '../data/themes';

const modes = ['system', 'light', 'dark'] as const;
type Mode = (typeof modes)[number];

const title = (word: string): string => word[0]!.toUpperCase() + word.slice(1);
// Each theme's name in its own voice: tool writes its interface lowercase.
// The tick at the end of the row, shown on the picked one (docs.css).
const themeOptions = THEMES.map((value) => ({
  value,
  label: (
    <>
      {value === 'tool' ? value : title(value)}
      <svg class="b-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </>
  ),
}));
// Icons only, each with its name for a screen reader.
const modeIcons: Record<Mode, JSX.Element> = {
  system: <path d="M4 5h16v11H4zM9 20h6M12 16v4" />,
  light: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" />
  ),
  dark: <path d="M20 14.5A8 8 0 0 1 9.500 4a8 8 0 1 0 10.5 10.5z" />,
};
const modeOptions = modes.map((value) => ({
  value,
  label: (
    <>
      <svg class="b-icon" viewBox="0 0 24 24" aria-hidden="true">
        {modeIcons[value]}
      </svg>
      <span class="docs-sr">{title(value)}</span>
    </>
  ),
}));

// The inline scripts in layouts/Docs.astro read the same key (data/themes.ts) and use the same stage selector.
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
      theme: s.theme && THEMES.includes(s.theme) ? s.theme : ('core' as Theme),
      mode: s.mode && modes.includes(s.mode) ? s.mode : ('system' as Mode),
    };
  });

  const pick = (next: { theme?: Theme; mode?: Mode }): void => {
    // The mode and the theme are two islands, each with its own state: the value this control
    // doesn't set is read from storage, where the other one last wrote it, not from this state.
    const stored = saved();
    const t = next.theme ?? (stored.theme && THEMES.includes(stored.theme) ? stored.theme : choice.theme);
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

/** In the bar, on every page: the theme of the demos. The frame stays in core, so the name says
 * what it changes. The choices sit under a "Demo theme" button, as radios. */
export function ThemeSelect(): JSX.Element {
  const [theme, , pick] = useChoice();
  return (
    <div class="docs-theme" data-test-docs-bar-theme>
      <Popover
        id="docs-theme"
        align="end"
        label="Demo theme"
        trigger={
          <Button variant="quiet" data-test-docs-theme-button>
            Demo theme
            <svg class="b-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </Button>
        }
      >
        <RadioGroup name="docs-theme" label="Demo theme" options={themeOptions} value={theme} onChange={(t) => pick({ theme: t })} />
      </Popover>
    </div>
  );
}
