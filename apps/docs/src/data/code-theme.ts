// The code blocks' Shiki theme, dark in both modes: the ground and the ink come from the dark
// colour tokens, so it stays the site's warm dark. The tokens have no syntax hues beyond red and
// yellow, so blue, green, purple and teal are the docs' own, all over 4.5:1 on that ground.
// Used by astro.config.mjs (MDX fences) and components/Demo.astro (the demos' code tabs).
import dark from '../../../../packages/tokens/src/color.dark.tokens.json' with { type: 'json' };

const { color } = dark;
const ink = color.text.$value.hex;
const muted = color['text-muted'].$value.hex;

const rule = (foreground: string, ...scope: string[]) => ({ scope, settings: { foreground } });

export const codeTheme = {
  name: 'beastui-dark',
  type: 'dark' as const,
  colors: { 'editor.background': color.surface.$value.hex, 'editor.foreground': ink },
  tokenColors: [
    rule(muted, 'comment', 'punctuation', 'meta.brace'),
    rule(color.danger.$value.hex, 'keyword', 'storage', 'keyword.operator.new'),
    rule(color['warning-text'].$value.hex, 'string', 'string punctuation.definition.string'),
    rule('#86b8f5', 'entity.name.tag', 'support.type.property-name'),
    rule('#a9cf8b', 'entity.other.attribute-name'),
    rule('#cfaaf5', 'entity.name.function', 'support.function', 'support.class.component', 'entity.name.type'),
    rule('#7fd1c1', 'constant', 'support.constant'),
    rule(ink, 'variable', 'meta.jsx.children'),
  ],
};
