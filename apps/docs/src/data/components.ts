// Every component page, grouped by family (the `group` of its frontmatter), A–Z in each. Read
// from the pages themselves, so a new page joins its family in the menu and in the index.
export const FAMILIES = ['Forms', 'Actions', 'Overlays', 'Feedback', 'Data display'] as const;

type Page = { frontmatter: { title: string; group: string; description: string }; url: string };

const pages = Object.values(import.meta.glob<Page>('../pages/components/*.mdx', { eager: true }));

// BASE_URL is "/" locally but "/BeastUI" (no slash) on Pages: end it with one.
const home = import.meta.env.BASE_URL.replace(/\/?$/, '/');

// A function, called when a page renders: the pages import the layout, which imports this file,
// which imports the pages. At load time a page's frontmatter may not be there yet (astro dev,
// when the first page asked for is a component page).
export const getFamilies = () => FAMILIES.map((title) => {
  const slug = title.toLowerCase().replace(/\s+/g, '-');
  return {
    title,
    slug,
    // The family's own index page (pages/components/[family].astro), the menu's chapter link.
    url: `${home}components/${slug}/`,
    links: pages
      .filter((p) => p.frontmatter.group === title)
      .map((p) => ({ title: p.frontmatter.title, url: `${p.url}/`, description: p.frontmatter.description }))
      .sort((a, b) => a.title.localeCompare(b.title)),
  };
});

// The pages before and after `here` in the menu's order, across families, for the links at the
// foot of a component page. Nothing for a page outside the list.
export const getPager = (here: string) => {
  const all = getFamilies().flatMap((f) => f.links);
  const at = all.findIndex((l) => l.url === here);
  return at < 0 ? undefined : { prev: all[at - 1], next: all[at + 1] };
};
