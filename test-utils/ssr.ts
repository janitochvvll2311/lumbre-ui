/** Removes SSR marker comments without relying on a backtracking regex. */
export function stripHtmlComments(value: string): string {
  let output = '';
  let cursor = 0;
  while (cursor < value.length) {
    const start = value.indexOf('<!--', cursor);
    if (start === -1) {
      output += value.slice(cursor);
      break;
    }
    output += value.slice(cursor, start);
    const end = value.indexOf('-->', start + 4);
    if (end === -1) break;
    cursor = end + 3;
  }
  return output;
}
