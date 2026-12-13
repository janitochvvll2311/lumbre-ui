import type { CodeLine, CodeToken } from '../code/tokens.js';

/** Severity of a code diagnostic. */
export type CodeDiagnosticSeverity = 'error' | 'warning' | 'info';

/** A syntax or authoring problem reported for a range of the editor value. */
export interface CodeDiagnostic {
  /** Human-readable message. Providers own the text and its localization. */
  message: string;
  /** Severity used for styling and status counts. Defaults to `error`. */
  severity?: CodeDiagnosticSeverity;
  /** Start offset in the editor value, inclusive. */
  start: number;
  /** End offset in the editor value, exclusive. */
  end: number;
}

/** Context passed to a diagnostic provider. */
export interface CodeDiagnosticContext {
  /** Current source value. */
  value: string;
  /** Canonical language id. */
  language: string;
}

/**
 * Returns diagnostics for the current value. Async providers may reject;
 * stale responses are ignored by the editor.
 */
export type CodeDiagnosticProvider = (
  context: CodeDiagnosticContext,
) => readonly CodeDiagnostic[] | Promise<readonly CodeDiagnostic[]>;

/** Detail of `lm-diagnostic`. */
export interface CodeDiagnosticEventDetail {
  /** Normalized diagnostics for the current value. */
  diagnostics: CodeDiagnostic[];
}

/** A token split around diagnostic ranges. */
export interface DecoratedCodeToken extends CodeToken {
  /** Highest severity covering this fragment. */
  severity?: CodeDiagnosticSeverity;
  /** Message of the diagnostic that produced the underline. */
  message?: string;
}

const SEVERITIES = new Set<CodeDiagnosticSeverity>(['error', 'warning', 'info']);
const SEVERITY_RANK: Record<CodeDiagnosticSeverity, number> = {
  info: 0,
  warning: 1,
  error: 2,
};
const DIAGNOSTIC_LIMIT = 100;

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

/**
 * Clamps, deduplicates, sorts and caps provider output. Invalid items and
 * empty ranges are dropped so a provider cannot corrupt the rendering.
 */
export function normalizeCodeDiagnostics(
  items: readonly CodeDiagnostic[] | undefined,
  value: string,
): CodeDiagnostic[] {
  if (!items || items.length === 0) return [];

  const seen = new Set<string>();
  const normalized: CodeDiagnostic[] = [];

  for (const item of items) {
    if (!item || typeof item.message !== 'string' || item.message.length === 0) continue;
    if (!Number.isFinite(item.start) || !Number.isFinite(item.end)) continue;

    const severity =
      item.severity && SEVERITIES.has(item.severity) ? item.severity : ('error' as const);
    const start = clamp(Math.floor(item.start), 0, value.length);
    const end = clamp(Math.floor(item.end), start, value.length);
    if (end <= start) continue;

    const key = `${severity}\u0000${start}\u0000${end}\u0000${item.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    normalized.push({ message: item.message, severity, start, end });
    if (normalized.length === DIAGNOSTIC_LIMIT) break;
  }

  normalized.sort((a, b) => a.start - b.start || a.end - b.end);
  return normalized;
}

/**
 * Splits token lines around diagnostic ranges so the overlay can underline
 * exactly the affected fragments, even when a range covers several tokens.
 */
export function decorateCodeLines(
  lines: readonly CodeLine[],
  diagnostics: readonly CodeDiagnostic[],
): DecoratedCodeToken[][] {
  if (diagnostics.length === 0) return lines.map((line) => line.map((token) => ({ ...token })));

  const decoratedLines: DecoratedCodeToken[][] = [];
  let offset = 0;

  for (const line of lines) {
    const decorated: DecoratedCodeToken[] = [];

    for (const token of line) {
      const tokenStart = offset;
      const tokenEnd = tokenStart + token.value.length;
      const breaks = new Set<number>([tokenStart, tokenEnd]);

      for (const diagnostic of diagnostics) {
        if (diagnostic.end <= tokenStart) continue;
        if (diagnostic.start >= tokenEnd) break;
        breaks.add(Math.max(tokenStart, diagnostic.start));
        breaks.add(Math.min(tokenEnd, diagnostic.end));
      }

      const points = [...breaks].sort((a, b) => a - b);
      for (let index = 0; index < points.length - 1; index += 1) {
        const start = points[index]!;
        const end = points[index + 1]!;
        if (end <= start) continue;

        let match: CodeDiagnostic | undefined;
        for (const diagnostic of diagnostics) {
          if (diagnostic.end <= start) continue;
          if (diagnostic.start >= end) break;
          if (
            !match ||
            SEVERITY_RANK[diagnostic.severity ?? 'error'] > SEVERITY_RANK[match.severity ?? 'error']
          ) {
            match = diagnostic;
          }
        }

        const value = token.value.slice(start - tokenStart, end - tokenStart);
        const previous = decorated[decorated.length - 1];
        const severity = match ? (match.severity ?? 'error') : undefined;

        if (
          previous &&
          previous.type === token.type &&
          previous.severity === severity &&
          previous.message === match?.message
        ) {
          previous.value += value;
        } else {
          decorated.push({
            type: token.type,
            value,
            ...(match ? { severity, message: match.message } : {}),
          });
        }
      }

      offset = tokenEnd;
    }

    decoratedLines.push(decorated);
    offset += 1;
  }

  return decoratedLines;
}
