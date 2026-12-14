import { html, nothing, type TemplateResult } from 'lit';
import type { CodeHighlighter, CodeLine, CodeToken } from './tokens.js';

/** Normalizes line endings without changing the source text otherwise. */
export function normalizeCode(code: string): string {
  return code.replace(/\r\n?/g, '\n');
}

/**
 * Source shown in the surface.
 *
 * A single trailing newline is removed so the document does not render an extra
 * empty line. Copy actions still use the original source.
 */
export function displayCode(code: string): string {
  const normalized = normalizeCode(code);
  return normalized.endsWith('\n') ? normalized.slice(0, -1) : normalized;
}

/**
 * Maps an offset in the raw source value to the displayed (normalized) source.
 *
 * CRLF and lone CR collapse to one `\n`, and the single trailing newline that
 * `displayCode()` drops is clamped to the displayed length. Offsets that fall
 * between a CR and its LF map to the position before the newline.
 */
export function displayOffset(value: string, offset: number): number {
  const safe = Math.max(0, Math.min(offset, value.length));
  let normalized = 0;

  for (let index = 0; index < safe; index += 1) {
    const character = value.charAt(index);
    if (character === '\r' && value.charAt(index + 1) === '\n') continue;
    normalized += 1;
  }

  const source = normalizeCode(value);
  const limit = source.endsWith('\n') ? source.length - 1 : source.length;
  return Math.min(normalized, limit);
}

/** Splits the displayed source into logical lines. */
export function splitCodeLines(code: string): string[] {
  return displayCode(code).split('\n');
}

function plainLine(line: string): CodeLine {
  return line ? [{ type: 'plain', value: line }] : [];
}

/** Plain token lines without a highlighter. */
export function plainCodeLines(code: string): CodeLine[] {
  return splitCodeLines(code).map(plainLine);
}

function mergeTokens(line: readonly CodeToken[]): CodeLine {
  const merged: CodeLine = [];

  for (const token of line) {
    if (!token.value) continue;
    const previous = merged[merged.length - 1];
    if (previous && previous.type === token.type) previous.value += token.value;
    else merged.push({ type: token.type, value: token.value });
  }

  return merged;
}

function isValidTokenLines(lines: readonly CodeLine[], source: string): boolean {
  if (lines.length !== source.split('\n').length) return false;

  const rebuilt = lines.map((line) => line.map((token) => token.value).join('')).join('\n');

  return rebuilt === source;
}

/**
 * Tokenizes the displayed source with an optional highlighter.
 *
 * Invalid highlighter output, including a mismatched line count or text that
 * does not round-trip, falls back to plain text instead of corrupting the
 * surface.
 */
export function tokenizeCode(
  code: string,
  highlighter?: CodeHighlighter,
  language = 'plaintext',
): CodeLine[] {
  const source = displayCode(code);
  if (!highlighter) return plainCodeLines(source);

  let lines: CodeLine[];
  try {
    lines = highlighter.tokenize(source, language);
  } catch {
    return plainCodeLines(source);
  }

  if (!Array.isArray(lines) || !isValidTokenLines(lines, source)) {
    return plainCodeLines(source);
  }

  return lines.map(mergeTokens);
}

/** Severity used to underline a token fragment. */
export type SurfaceDiagnosticSeverity = 'error' | 'warning' | 'info';

/** A token optionally decorated with a diagnostic. */
export interface DecoratedSurfaceToken extends CodeToken {
  /** Highest severity covering this fragment. */
  severity?: SurfaceDiagnosticSeverity;
  /** Message of the diagnostic that produced the underline. */
  message?: string;
}

/** Renders token lines inside a `<pre><code>` surface. */
export function renderTokenLines(
  lines: readonly (readonly DecoratedSurfaceToken[])[],
): TemplateResult {
  return html`${lines.map(
    (line, index) =>
      html`${line.map(
        (token) =>
          html`<span
            class="token token-${token.type}${
              token.severity ? ` diagnostic diagnostic-${token.severity}` : ''
            }"
            title=${token.severity ? (token.message ?? nothing) : nothing}
            >${token.value}</span
          >`,
      )}${index < lines.length - 1 ? '\n' : ''}`,
  )}`;
}

/** Renders the line-number gutter. */
export function renderGutter(count: number): TemplateResult {
  return html`${Array.from({ length: count }, (_, index) => index + 1).map(
    (line) => html`<span class="gutter-line" part="line-number">${line}</span>`,
  )}`;
}

/** Renders both gutter and code content for a surface. */
export function renderCodeSurface(
  lines: readonly CodeLine[],
  lineNumbers: boolean,
): { gutter: TemplateResult | typeof nothing; content: TemplateResult } {
  return {
    gutter: lineNumbers ? renderGutter(lines.length) : nothing,
    content: renderTokenLines(lines),
  };
}
