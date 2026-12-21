/*
 * One set of animation speeds: every transition and animation takes its duration and curve from
 * the motion tokens (--b-duration-*, --b-easing-*), in the components and in the docs site.
 *
 * Allowed, on purpose: `0s` (no delay) and `1ms` (the reduced-motion stand-in for "instant"),
 * and `linear` or `ease-in-out` on an `infinite` loop (a spinner, a sway: a steady or symmetric curve,
 * not a token).
 */
import { describe, expect, it } from 'vitest';

// Vite reads import.meta.glob as written; the project does not load Vite's client types.
const FILES = {
  // @ts-expect-error glob is added by Vite
  ...import.meta.glob('../src/**/*.css', { query: '?raw', import: 'default', eager: true }),
  // @ts-expect-error glob is added by Vite
  ...import.meta.glob('../../../apps/docs/src/styles/*.css', { query: '?raw', import: 'default', eager: true }),
} as Record<string, string>;

const MOTION = /(?:^|[\s;{])((?:transition|animation)[a-z-]*)\s*:\s*([^;}]+)/g;
const VAR = /var\((?:[^()]|\([^()]*\))*\)/g;

function problems(css: string): string[] {
  const found: string[] = [];
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, prop = '', raw = ''] of bare.matchAll(MOTION)) {
    const value = raw.replace(VAR, '').replace(/\b0s\b|\b1ms\b/g, '');
    const rest = /\binfinite\b/.test(value) ? value.replace(/\b(?:linear|ease-in-out)\b/g, '') : value;
    if (/\d(?:ms|s)\b/.test(rest) || /\b(?:ease|ease-in|ease-out|ease-in-out|linear)\b|cubic-bezier|steps\(/.test(rest)) {
      found.push(`${prop}: ${raw.trim()}`);
    }
  }
  return found;
}

describe('motion', () => {
  it('finds the files it is meant to check', () => {
    expect(Object.keys(FILES).length).toBeGreaterThan(30);
    expect(Object.keys(FILES).some((f) => f.endsWith('docs.css'))).toBe(true);
  });

  for (const [file, css] of Object.entries(FILES)) {
    it(`${file.replace(/^(\.\.\/)+/, '')} keeps no duration or curve of its own`, () => {
      expect(problems(css)).toEqual([]);
    });
  }
});
