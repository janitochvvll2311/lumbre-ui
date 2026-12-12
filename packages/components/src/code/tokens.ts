/** Semantic token kinds produced by a code highlighter. */
export type CodeTokenType =
  | 'plain'
  | 'keyword'
  | 'type'
  | 'string'
  | 'comment'
  | 'number'
  | 'boolean'
  | 'function'
  | 'property'
  | 'operator'
  | 'punctuation'
  | 'tag'
  | 'attribute'
  | 'constant'
  | 'variable'
  | 'regex'
  | 'inserted'
  | 'deleted'
  | 'meta';

/** One token of a highlighted code line. */
export interface CodeToken {
  /** Token kind used for styling. */
  type: CodeTokenType;
  /** Exact source text of the token. */
  value: string;
}

/** A line of tokens. */
export type CodeLine = CodeToken[];

/** A pluggable code highlighter. */
export interface CodeHighlighter {
  /** Unique identifier. */
  id: string;
  /** Canonical language ids this highlighter handles, or `*` for all. */
  languages: readonly string[];
  /** Higher values are tried first. Defaults to `0`. */
  priority?: number;
  /** Returns one token line per source line. */
  tokenize(code: string, language: string): CodeLine[];
}

interface RegisteredHighlighter {
  highlighter: CodeHighlighter;
  order: number;
}

const globalHighlighters = new Map<string, RegisteredHighlighter>();
let registrationOrder = 0;

/**
 * Registers a code highlighter for every instance.
 *
 * Registering another highlighter with the same id replaces it. Instance
 * highlighters always take precedence. Highlighters are never registered
 * automatically: the opt-in catalog is a separate entry point and the
 * application decides which languages to load.
 *
 * @param highlighter Highlighter to register.
 * @returns A disposer that removes this exact highlighter.
 */
export function registerCodeHighlighter(highlighter: CodeHighlighter): () => void {
  const registered: RegisteredHighlighter = {
    highlighter,
    order: (registrationOrder += 1),
  };
  globalHighlighters.set(highlighter.id, registered);

  return () => {
    if (globalHighlighters.get(highlighter.id) === registered) {
      globalHighlighters.delete(highlighter.id);
    }
  };
}

/** Removes a globally registered highlighter by id. */
export function unregisterCodeHighlighter(id: string): boolean {
  return globalHighlighters.delete(id);
}

/** Globally registered highlighters, highest priority and most recent first. */
export function getCodeHighlighters(): readonly CodeHighlighter[] {
  return [...globalHighlighters.values()]
    .sort((a, b) => {
      const priority = (b.highlighter.priority ?? 0) - (a.highlighter.priority ?? 0);
      return priority !== 0 ? priority : b.order - a.order;
    })
    .map((entry) => entry.highlighter);
}

/**
 * Finds the first highlighter that supports a language.
 *
 * Instance highlighters are searched before the global registry. A highlighter
 * with `*` in `languages` matches any language.
 *
 * @param language Canonical language id.
 * @param instanceHighlighters Optional instance-level candidates.
 */
export function resolveCodeHighlighter(
  language: string,
  instanceHighlighters: readonly CodeHighlighter[] = [],
): CodeHighlighter | undefined {
  const candidates = [...instanceHighlighters, ...getCodeHighlighters()];
  return candidates.find(
    (highlighter) =>
      highlighter.languages.includes(language) || highlighter.languages.includes('*'),
  );
}
