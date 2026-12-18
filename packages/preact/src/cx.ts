/** Joins the class names that are set; undefined when none is, so no empty class="" is rendered. */
export const cx = (...parts: (string | false | null | undefined)[]): string | undefined =>
  parts.filter(Boolean).join(' ') || undefined;
