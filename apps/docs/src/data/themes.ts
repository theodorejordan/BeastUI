/** The demo themes, in the order the bar lists them, and where the docs remember the choice.
 * Shared by the bar's islands, the layout's inline scripts and the e2e specs. */
export const THEMES = ['core', 'tool', 'playful'] as const;
export type Theme = (typeof THEMES)[number];

export const STORAGE_KEY = 'beastui-docs';
