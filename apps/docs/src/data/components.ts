// Every component page, grouped by family (the `group` of its frontmatter), A–Z in each. Read
// from the pages themselves, so a new page joins its family in the menu and in the index.
export const FAMILIES = ['Forms', 'Actions', 'Overlays', 'Feedback', 'Data display'] as const;

type Page = { frontmatter: { title: string; group: string; description: string }; url: string };

const pages = Object.values(import.meta.glob<Page>('../pages/components/*.mdx', { eager: true }));

export const families = FAMILIES.map((title) => ({
  title,
  links: pages
    .filter((p) => p.frontmatter.group === title)
    .map((p) => ({ title: p.frontmatter.title, url: `${p.url}/`, description: p.frontmatter.description }))
    .sort((a, b) => a.title.localeCompare(b.title)),
}));
