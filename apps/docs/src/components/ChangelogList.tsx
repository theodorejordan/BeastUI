/**
 * The changelog page's island: the search field, then one <details> per release. Rendered on the
 * server with everything in it, so without JavaScript the whole history reads; only the search
 * (and remembering what is open) needs the script.
 *
 * Searching looks at component names only, "General" included. While the field holds text, every
 * release with a matching component opens and the others go; inside a release only the matching
 * components stay, and its summary counts what stays. Emptying the field is the page as it came:
 * the latest release open, the others closed.
 */
import { useState } from 'preact/hooks';
import { KINDS, type ComponentChanges, type Kind, type Release } from '../data/changelog';

interface Props {
  releases: Release[];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-15" → "15 Dec 2026", read from the text so the time zone can't move the day. */
function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m! - 1]} ${y}`;
}

/** Backticks in a line make inline code; the line is the author's, not a visitor's. */
function Line({ text }: { text: string }) {
  return (
    <>
      {text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}
    </>
  );
}

/** "General" first, then the order the entry was written in. */
function sorted(components: ComponentChanges[]): ComponentChanges[] {
  return [...components].sort((a, b) => Number(b.name === 'General') - Number(a.name === 'General'));
}

function summary(components: ComponentChanges[]): string {
  const parts: string[] = [];
  for (const { kind, summary: [one, many] } of KINDS) {
    const n = components.reduce((sum, c) => sum + (c[kind]?.length ?? 0), 0);
    if (n) parts.push(`${n} ${n === 1 ? one : many}`);
  }
  return parts.join(' · ');
}

export default function ChangelogList({ releases }: Props) {
  const [query, setQuery] = useState('');
  // What the visitor opened or closed by hand; a release not in it follows the default.
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const needle = query.trim().toLowerCase();
  const searching = needle !== '';

  const shown = releases
    .map((release) => ({
      release,
      components: sorted(release.components).filter((c) => !searching || c.name.toLowerCase().includes(needle)),
    }))
    .filter((r) => r.components.length > 0);

  const status = !searching
    ? ''
    : shown.length === 0
      ? `No component matches "${query.trim()}"`
      : `${shown.length} ${shown.length === 1 ? 'release' : 'releases'} with a matching component`;

  return (
    <div data-test-changelog>
      <div class="docs-changelog__top">
        <p class="docs-changelog__lead">What changed in each release</p>
        <div class="docs-changelog__search">
          <label class="docs-changelog__label" for="changelog-search">
            Search by component
          </label>
          <input
            id="changelog-search"
            class="b-input"
            type="search"
            placeholder="Search by component"
            autocomplete="off"
            value={query}
            data-test-changelog-search
            onInput={(e) => {
              setQuery(e.currentTarget.value);
              // A new search is a new start: what was opened by hand is forgotten.
              setOpened({});
            }}
          />
        </div>
      </div>

      <p class="docs-changelog__status" role="status" aria-live="polite" data-test-changelog-status>
        {status}
      </p>

      <div class="docs-changelog__list">
        {shown.map(({ release, components }, i) => {
          const open = opened[release.version] ?? (searching || i === 0);
          return (
            <details
              key={release.version}
              open={open}
              data-test-changelog-version={release.version}
              onToggle={(e) => {
                const now = e.currentTarget.open;
                setOpened((o) => (o[release.version] === now ? o : { ...o, [release.version]: now }));
              }}
            >
              <summary>
                <span class="b-chevron" aria-hidden="true" />
                <h2 class="docs-changelog__version">{release.version}</h2>
                <time class="docs-changelog__date" dateTime={release.date}>
                  {formatDate(release.date)}
                </time>
              </summary>
              <div class="docs-changelog__body">
                <p class="docs-changelog__summary" data-test-changelog-summary>
                  {summary(components)}
                </p>
                {KINDS.filter(({ kind }) => components.some((c) => c[kind]?.length)).map(({ kind, label }) => (
                  <section class="docs-changelog__kind-section" key={kind} data-test-changelog-kind={kind}>
                    <h3 class="docs-changelog__kind" data-kind={kind as Kind}>
                      {label}
                    </h3>
                    <div>
                      {components
                        .filter((c) => c[kind]?.length)
                        .map((c) => (
                          <div class="docs-changelog__component" key={c.name} data-test-changelog-component={c.name}>
                            <h4>{c.name}</h4>
                            <ul>
                              {c[kind]!.map((text) => (
                                <li key={text} data-test-changelog-line>
                                  <Line text={text} />
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                    </div>
                  </section>
                ))}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
