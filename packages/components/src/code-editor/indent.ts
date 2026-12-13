/**
 * Clamps an indentation width to the supported 1–8 integer range.
 *
 * Invalid, non-finite or missing values fall back to two spaces.
 *
 * @param value Raw value from an attribute or selector.
 * @param fallback Width used when the value is not a finite number.
 */
export function normalizeIndentSize(value: unknown, fallback = 2): number {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(8, Math.max(1, Math.round(number)));
}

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
  const width = normalizeIndentSize(indentSize);
  return opensBlock ? `${leading}${' '.repeat(width)}` : leading;
}
