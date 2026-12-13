import type { CodeLexicalState, CodeStatefulHighlighter } from './lexical-state.js';
import type { CodeHighlighter, CodeLine, CodeTokenType } from './tokens.js';

/** An embedded language region inside a source document. */
export interface CodeRegion {
  /** Canonical language id for the region. Omit for a literal token region. */
  language?: string;
  /** Start offset in the source, inclusive. */
  start: number;
  /** End offset in the source, exclusive. */
  end: number;
  /**
   * Emits the region as this token type instead of delegating to a language.
   * Used for string literal segments and interpolation markers.
   */
  token?: CodeTokenType;
}

/** Finds embedded language regions in a source document. */
export type CodeRegionRouter = (code: string) => readonly CodeRegion[];

/** Resolves a highlighter for an embedded language. */
export type CodeHighlighterResolver = (language: string) => CodeHighlighter | undefined;

/** Accumulates token lines from several highlighter runs. */
class LineComposer {
  readonly lines: CodeLine[] = [[]];

  append(lines: readonly CodeLine[]): void {
    lines.forEach((tokens, index) => {
      if (index > 0) this.lines.push([]);
      for (const token of tokens) this.push(token.type, token.value);
    });
  }

  private push(type: CodeTokenType, value: string): void {
    if (!value) return;
    const line = this.lines[this.lines.length - 1]!;
    const previous = line[line.length - 1];
    if (previous && previous.type === type) previous.value += value;
    else line.push({ type, value });
  }
}

/** Options for a highlighter composed from embedded regions. */
export interface RoutedHighlighterOptions {
  /** Unique identifier. */
  id: string;
  /** Canonical language ids handled by this highlighter. */
  languages: readonly string[];
  /** Higher values are tried first. */
  priority?: number;
  /** Returns sorted, non-overlapping regions to delegate. */
  route: CodeRegionRouter;
  /** Highlighter for text outside the regions. */
  fallback: CodeHighlighter;
  /** Language passed to the fallback highlighter. Defaults to the routed language. */
  fallbackLanguage?: string;
  /** Resolves highlighters for embedded languages. */
  resolve: CodeHighlighterResolver;
  /** Maximum nested routed highlighters. Defaults to 8. */
  maxDepth?: number;
}

function normalizeRegions(regions: readonly CodeRegion[], length: number): CodeRegion[] {
  const valid: CodeRegion[] = [];
  for (const region of regions) {
    if (!region || (!region.language && !region.token)) continue;
    if (!Number.isFinite(region.start) || !Number.isFinite(region.end)) continue;
    const start = Math.max(0, Math.floor(region.start));
    const end = Math.min(length, Math.floor(region.end));
    if (end <= start) continue;
    valid.push({ language: region.language, start, end, token: region.token });
  }
  valid.sort((a, b) => a.start - b.start || a.end - b.end);

  const normalized: CodeRegion[] = [];
  let cursor = 0;
  for (const region of valid) {
    if (region.start < cursor) continue;
    normalized.push(region);
    cursor = region.end;
  }
  return normalized;
}

function tokenLines(source: string, type: CodeTokenType): CodeLine[] {
  return source.split('\n').map((line) => (line ? [{ type, value: line }] : []));
}

/**
 * Creates a highlighter that delegates embedded regions to other highlighters.
 *
 * The router returns the regions; the outer text is highlighted by `fallback`.
 * This keeps language-specific routing (Lit, HTML scripts, Markdown fences)
 * separate from the tokenizer and lets diagnostics reuse the same regions.
 */
export function createRoutedHighlighter(options: RoutedHighlighterOptions): CodeHighlighter {
  const maxDepth = options.maxDepth ?? 8;
  const statefulFallback = options.fallback as CodeHighlighter & CodeStatefulHighlighter;
  let depth = 0;

  const run = (code: string, language: string, state: CodeLexicalState): CodeLine[] => {
    const source = code.replace(/\r\n?/g, '\n');
    const fallback = (text: string): CodeLine[] =>
      statefulFallback.tokenizeState
        ? statefulFallback.tokenizeState(text, options.fallbackLanguage ?? language, state)
        : options.fallback.tokenize(text, options.fallbackLanguage ?? language);

    if (depth >= maxDepth) return fallback(source);

    depth += 1;
    try {
      const regions = normalizeRegions(options.route(source), source.length);
      const composer = new LineComposer();
      let cursor = 0;

      for (const region of regions) {
        if (region.start > cursor) {
          composer.append(fallback(source.slice(cursor, region.start)));
        }

        const embedded = options.resolve(region.language ?? '');
        let lines: CodeLine[];
        try {
          lines = region.token
            ? tokenLines(source.slice(region.start, region.end), region.token)
            : embedded
              ? embedded.tokenize(source.slice(region.start, region.end), region.language ?? '')
              : fallback(source.slice(region.start, region.end));
        } catch {
          lines = fallback(source.slice(region.start, region.end));
        }
        composer.append(lines);
        cursor = region.end;
      }

      if (cursor < source.length) composer.append(fallback(source.slice(cursor)));

      return composer.lines;
    } finally {
      depth -= 1;
    }
  };

  const highlighter: CodeHighlighter & CodeStatefulHighlighter = {
    id: options.id,
    languages: options.languages,
    priority: options.priority,
    tokenize(code: string, language: string): CodeLine[] {
      return run(code, language, { braceDepth: 0 });
    },
    tokenizeState(code: string, language: string, state: CodeLexicalState): CodeLine[] {
      return run(code, language, state);
    },
  };

  return highlighter;
}
