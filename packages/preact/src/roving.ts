/**
 * The keys of a list you move through with the arrows, shared by Menu and MultiSelect:
 * ArrowDown / ArrowUp, Home / End, and a letter that jumps to the next entry starting with it.
 * `wrap`: past the last entry the focus returns to the first (a menu), or it stops (a listbox).
 * Returns true when the key was one of these; Tab, Enter and Space stay with each component.
 */
export function moveFocus(event: KeyboardEvent, list: HTMLElement[], wrap: boolean): boolean {
  const n = list.length;
  const from = list.indexOf(document.activeElement as HTMLElement);
  const to = (index: number): true => {
    event.preventDefault();
    list[Math.min(Math.max(index, 0), n - 1)]?.focus();
    return true;
  };

  switch (event.key) {
    case 'ArrowDown':
      return to(from < 0 ? 0 : wrap ? (from + 1) % n : from + 1);
    case 'ArrowUp':
      return to(from < 0 ? n - 1 : wrap ? (from - 1 + n) % n : from - 1);
    case 'Home':
      return to(0);
    case 'End':
      return to(n - 1);
  }

  if (event.key.length !== 1 || event.key === ' ' || event.ctrlKey || event.metaKey || event.altKey) return false;
  const letter = event.key.toLowerCase();
  for (let step = 1; step <= n; step++) {
    const entry = list[(from + step) % n]!;
    if (entry.textContent?.trim().toLowerCase().startsWith(letter)) {
      entry.focus();
      break;
    }
  }
  return true;
}
