// Lays out a demo's HTML for reading, the way Prettier would: each line indented by how deep it
// sits, and a tag too long for the line broken into one attribute per line. For the code tab only:
// the preview renders the string as written. Works on the demos' own shape, one element (or one
// line of text) per line.

const VOID = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const WIDTH = 80;
const STEP = '  ';

/** Opened minus closed elements on a line: void and self-closing tags count for nothing. */
const depthChange = (line: string): number => {
  let n = 0;
  for (const m of line.matchAll(/<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g)) {
    const [, close, name, selfClose] = m;
    if (close) n -= 1;
    else if (!selfClose && !VOID.has(name!.toLowerCase())) n += 1;
  }
  return n;
};

/** `<tag a="1" b="2">rest` as `<tag`, each attribute on its own line, then `>rest`. */
const breakTag = (line: string, pad: string): string => {
  const m = line.match(/^<([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)+)\s*(\/?>)(.*)$/);
  if (!m) return pad + line;
  const [, name, attrs, end, rest] = m;
  const list = [...attrs!.matchAll(/[^\s=>/]+(?:="[^"]*")?/g)].map((a) => `${pad}${STEP}${a[0]}`);
  return [`${pad}<${name}`, ...list, `${pad}${end}${rest}`].join('\n');
};

export function indentHtml(html: string): string {
  let depth = 0;
  let raw = false; // inside a <textarea>: its text is content, kept as written
  const out: string[] = [];
  // A tag the source writes over several lines is first put back on one. A line too long, or one
  // that opens or closes several elements (`<tbody><tr><td>`), is then cut between tags that
  // touch: each part gets its own line and depth.
  const lines = html
    .replace(/<[a-zA-Z](?:[^<>"]|"[^"]*")*>/g, (tag) => tag.replace(/\s*\n\s*/g, ' '))
    .split('\n')
    .flatMap((l) => {
      const line = l.trim();
      const cut = (line.length > WIDTH || Math.abs(depthChange(line)) > 1) && !/<textarea\b/i.test(line);
      return cut ? line.split(/(?<=>)(?=<)/) : [l];
    });
  for (const source of lines) {
    if (raw) {
      out.push(source);
      if (/<\/textarea>/i.test(source)) {
        raw = false;
        depth -= 1;
      }
      continue;
    }
    const line = source.trim();
    if (!line) {
      out.push('');
      continue;
    }
    const level = Math.max(0, depth - (line.startsWith('</') ? 1 : 0));
    const pad = STEP.repeat(level);
    out.push(pad.length + line.length > WIDTH ? breakTag(line, pad) : pad + line);
    depth = Math.max(0, depth + depthChange(line));
    if (/<textarea\b/i.test(line) && !/<\/textarea>/i.test(line)) raw = true;
  }
  return out.join('\n');
}
