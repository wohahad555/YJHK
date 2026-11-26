/** Escape % and _ so user input is treated as literal in LIKE. */
export function escapeLike(value: string) {
  return value.replace(/[%_]/g, (ch) => `\\${ch}`);
}

export function resolveKeyword(query: { keyword?: string; q?: string }) {
  return (query.keyword || query.q || '').trim();
}

export function likeContains(value: string) {
  return `%${escapeLike(value)}%`;
}
