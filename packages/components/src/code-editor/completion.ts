/** Category of a completion item. */
export type CodeCompletionKind =
  'keyword' | 'variable' | 'function' | 'property' | 'type' | 'constant' | 'text';

/** Explicit replacement range, as offsets into the source value. */
export interface CodeCompletionRange {
  start: number;
  end: number;
}

/** One suggestion returned by a completion provider. */
export interface CodeCompletionItem {
  /** Text shown in the list and used for prefix filtering. */
  label: string;
  /** Text inserted on accept. Defaults to `label`. */
  insertText?: string;
  /** Optional category used for styling and status. */
  kind?: CodeCompletionKind;
  /** Short hint shown next to the label. */
  detail?: string;
  /** Longer description, currently exposed to consumers through the event. */
  documentation?: string;
  /** Range to replace. Defaults to the word under the caret. */
  range?: CodeCompletionRange;
}

/** Context passed to a completion provider. */
export interface CodeCompletionContext {
  /** Current source value. */
  value: string;
  /** Caret offset, or the selection end when there is a selection. */
  position: number;
  /** Word characters immediately before `position`, empty for explicit requests. */
  prefix: string;
  /** Canonical language id. */
  language: string;
}

/**
 * Returns suggestions for the current context. Async providers may reject;
 * stale responses are ignored by the editor.
 */
export type CodeCompletionProvider = (
  context: CodeCompletionContext,
) => CodeCompletionItem[] | Promise<CodeCompletionItem[]>;

/** Detail of `lm-completion-insert`. */
export interface CodeCompletionInsertDetail {
  /** Accepted item, after prefix filtering. */
  item: CodeCompletionItem;
  /** Value after the insertion. */
  value: string;
  /** Caret offset after the insertion. */
  position: number;
}

const COMPLETION_LIMIT = 50;
const WORD_CHARACTER = /[\p{L}\p{N}_$]/u;

/**
 * Finds the word prefix immediately before `position`.
 *
 * @param value Source value.
 * @param position Caret offset.
 */
export function completionPrefix(
  value: string,
  position: number,
): { prefix: string; start: number } {
  const safe = Math.max(0, Math.min(position, value.length));
  let start = safe;
  while (start > 0 && WORD_CHARACTER.test(value.charAt(start - 1))) start -= 1;
  return { prefix: value.slice(start, safe), start };
}

/**
 * Filters items by the prefix, matching `label` or `insertText` from the start.
 * An empty prefix keeps every item.
 */
export function filterCodeCompletions(
  items: readonly CodeCompletionItem[],
  prefix: string,
): CodeCompletionItem[] {
  if (!prefix) return [...items];
  const needle = prefix.toLowerCase();
  return items.filter((item) => {
    const label = item.label?.toLowerCase() ?? '';
    const insert = (item.insertText ?? item.label)?.toLowerCase() ?? '';
    return label.startsWith(needle) || insert.startsWith(needle);
  });
}

/**
 * Drops malformed and duplicate items and caps the list so a large provider
 * cannot flood the popup.
 */
export function normalizeCodeCompletions(
  items: readonly CodeCompletionItem[],
): CodeCompletionItem[] {
  const seen = new Set<string>();
  const normalized: CodeCompletionItem[] = [];

  for (const item of items) {
    if (!item || typeof item.label !== 'string' || item.label.length === 0) continue;
    const key = `${item.label}\u0000${item.insertText ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    normalized.push(item);
    if (normalized.length === COMPLETION_LIMIT) break;
  }

  return normalized;
}

/**
 * Clamps a provider range, or the fallback range, to the current value.
 * Invalid ranges collapse to the fallback start.
 */
export function completionRange(
  range: CodeCompletionRange | undefined,
  value: string,
  fallback: CodeCompletionRange,
): CodeCompletionRange {
  const candidate = range ?? fallback;
  const start = Math.max(0, Math.min(candidate.start, value.length));
  const end = Math.max(start, Math.min(candidate.end, value.length));
  return { start, end };
}
