// The BeastUI docs (decision 0008): static Astro pages, Preact islands only where behaviour is
// shown, styled with @beastui/css. In the workspace, the packages are read from their src/
// (decision 0003), so the docs also test the unbuilt path through Vite.
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import { defineConfig } from 'astro/config';
import { codeTheme } from './src/data/code-theme.ts';

// MDX takes two spaces off every line of a multi-line string in an attribute, so the Preact
// samples lost their indentation. Written as one line with \n escapes before MDX reads them, they
// keep it.
const keepSampleIndent = {
  name: 'keep-sample-indent',
  enforce: 'pre',
  transform(code, id) {
    if (!id.endsWith('.mdx')) return;
    return code.replace(/preact=\{`((?:\\.|[^`\\])*)`\}/g, (_, sample) => `preact={\`${sample.replace(/\r?\n/g, '\\n')}\`}`);
  },
};

export default defineConfig({
  // On GitHub Pages the site lives under /BeastUI/: the docs workflow passes the origin and the
  // path from actions/configure-pages. Locally (dev, preview, e2e) both stay unset: served at /.
  site: process.env.DOCS_SITE || undefined,
  base: process.env.DOCS_BASE || undefined,
  integrations: [preact(), mdx()],
  vite: { plugins: [keepSampleIndent] },
  markdown: {
    shikiConfig: { theme: codeTheme },
  },
});
