/**
 * Indentation inserted after pressing Enter.
 *
 * Copies the leading whitespace of the current line and adds one level when the
 * line before the caret ends with an opening bracket. Only spaces are added for
 * the extra level; existing tabs are preserved as written.
 */
export function indentationForNewLine(value: string, position: number, indentSize: number): string {
  const safe = Math.max(0, Math.min(position, value.length));
  const lineStart = value.lastIndexOf('\n', Math.max(0, safe - 1)) + 1;
  const line = value.slice(lineStart, safe);
  const leading = /^[ \t]*/.exec(line)?.[0] ?? '';
  const opensBlock = /[{[(]\s*$/.test(line);
  return opensBlock ? `${leading}${' '.repeat(Math.max(0, indentSize))}` : leading;
}
