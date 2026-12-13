/**
 * Shared lexical profiles for the opt-in editor language services.
 *
 * They describe only comments and strings: enough to skip opaque regions
 * without shipping a parser. Diagnostics and document symbols keep their own
 * language-specific rules on top of this table.
 */

/** String or character literal delimiters. */
export interface CodeStringRule {
  open: string;
  close: string;
  /** Allows the string to span lines, as in template or triple-quoted strings. */
  multiline?: boolean;
  /** Honors a backslash escape. */
  escape?: boolean;
  /** Treats a doubled closing delimiter as an escaped delimiter, as in SQL. */
  doubled?: boolean;
}

/** Block comment delimiters. */
export interface CodeCommentRule {
  open: string;
  close: string;
}

/** Lexical profile for a canonical language id. */
export interface CodeLanguageProfile {
  lineComments?: readonly string[];
  /** Only treats a line comment as a comment at the start or after whitespace. */
  lineCommentBoundary?: boolean;
  blockComments?: readonly CodeCommentRule[];
  strings?: readonly CodeStringRule[];
  /** Checks `()`, `[]` and `{}` balance. Defaults to true for lexical profiles. */
  brackets?: boolean;
  /** Scans balanced HTML/XML tags instead of lexical constructs. */
  markup?: boolean;
  /** Scans Markdown code fences. */
  fences?: boolean;
  /** Scans unified diff hunk headers. */
  diff?: boolean;
}

const SINGLE_QUOTE: CodeStringRule = { open: "'", close: "'", escape: true };
const DOUBLE_QUOTE: CodeStringRule = { open: '"', close: '"', escape: true };
const SQL_SINGLE_QUOTE: CodeStringRule = { open: "'", close: "'", escape: true, doubled: true };
const BACKTICK: CodeStringRule = { open: '`', close: '`', escape: true, multiline: true };
const RAW_BACKTICK: CodeStringRule = { open: '`', close: '`', multiline: true };
const TRIPLE_DOUBLE: CodeStringRule = { open: '"""', close: '"""', escape: true, multiline: true };
const TRIPLE_SINGLE: CodeStringRule = { open: "'''", close: "'''", escape: true, multiline: true };

const C_BLOCK: CodeCommentRule = { open: '/*', close: '*/' };

function cLike(
  strings: readonly CodeStringRule[] = [SINGLE_QUOTE, DOUBLE_QUOTE],
): CodeLanguageProfile {
  return {
    lineComments: ['//'],
    blockComments: [C_BLOCK],
    strings,
    brackets: true,
  };
}

const PROFILES: Record<string, CodeLanguageProfile> = {
  javascript: cLike([SINGLE_QUOTE, DOUBLE_QUOTE, BACKTICK]),
  typescript: cLike([SINGLE_QUOTE, DOUBLE_QUOTE, BACKTICK]),
  lit: cLike([SINGLE_QUOTE, DOUBLE_QUOTE, BACKTICK]),
  json: {
    lineComments: ['//'],
    blockComments: [C_BLOCK],
    strings: [DOUBLE_QUOTE],
    brackets: true,
  },
  html: { markup: true },
  xml: { markup: true },
  vue: { markup: true },
  astro: { markup: true },
  css: { blockComments: [C_BLOCK], strings: [SINGLE_QUOTE, DOUBLE_QUOTE], brackets: true },
  scss: {
    lineComments: ['//'],
    blockComments: [C_BLOCK],
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
  },
  markdown: { fences: true },
  shell: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE, BACKTICK],
    brackets: true,
  },
  sql: {
    lineComments: ['--'],
    blockComments: [C_BLOCK],
    strings: [SQL_SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
  },
  yaml: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [SQL_SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
  },
  toml: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [TRIPLE_DOUBLE, TRIPLE_SINGLE, SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
  },
  diff: { diff: true },
  python: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [TRIPLE_DOUBLE, TRIPLE_SINGLE, SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
  },
  rust: cLike([DOUBLE_QUOTE]),
  go: {
    lineComments: ['//'],
    blockComments: [C_BLOCK],
    strings: [DOUBLE_QUOTE, SINGLE_QUOTE, RAW_BACKTICK],
    brackets: true,
  },
  java: cLike(),
  c: cLike(),
  cpp: cLike(),
  csharp: cLike(),
  php: {
    lineComments: ['//', '#'],
    lineCommentBoundary: true,
    blockComments: [C_BLOCK],
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE, BACKTICK],
    brackets: true,
  },
  ruby: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE, BACKTICK],
    brackets: true,
  },
  swift: {
    lineComments: ['//'],
    blockComments: [C_BLOCK],
    strings: [TRIPLE_DOUBLE, DOUBLE_QUOTE],
    brackets: true,
  },
  kotlin: cLike([TRIPLE_DOUBLE, SINGLE_QUOTE, DOUBLE_QUOTE]),
  lua: {
    lineComments: ['--'],
    blockComments: [{ open: '--[[', close: ']]' }],
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
  },
  graphql: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [TRIPLE_DOUBLE, DOUBLE_QUOTE],
    brackets: true,
  },
  dockerfile: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
  },
  ini: {
    lineComments: [';', '#'],
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: false,
  },
  http: { brackets: false },
  makefile: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
  },
  plaintext: { brackets: false },
};

/** Returns the lexical profile for a canonical language id. */
export function getLanguageProfile(language: string): CodeLanguageProfile | undefined {
  return Object.hasOwn(PROFILES, language) ? PROFILES[language] : undefined;
}

/** Canonical ids with a lexical profile. */
export function getLanguageProfileIds(): string[] {
  return Object.keys(PROFILES);
}

/** Returns the longest string rule that starts at `index`. */
export function matchCodeString(
  code: string,
  index: number,
  rules: readonly CodeStringRule[],
): CodeStringRule | undefined {
  let match: CodeStringRule | undefined;
  for (const rule of rules) {
    if (!code.startsWith(rule.open, index)) continue;
    if (!match || rule.open.length > match.open.length) match = rule;
  }
  return match;
}

/** Returns the longest line comment that starts at `index`, honoring a boundary. */
export function matchCodeLineComment(
  code: string,
  index: number,
  rules: readonly string[],
  boundary: boolean,
): string | undefined {
  let match: string | undefined;
  for (const prefix of rules) {
    if (!code.startsWith(prefix, index)) continue;
    if (!match || prefix.length > match.length) match = prefix;
  }
  if (!match) return undefined;
  if (!boundary || index === 0) return match;
  return /[\s;]/.test(code.charAt(index - 1)) ? match : undefined;
}

/** Returns the block comment rule that starts at `index`. */
export function matchCodeBlockComment(
  code: string,
  index: number,
  rules: readonly CodeCommentRule[],
): CodeCommentRule | undefined {
  let match: CodeCommentRule | undefined;
  for (const rule of rules) {
    if (!code.startsWith(rule.open, index)) continue;
    if (!match || rule.open.length > match.open.length) match = rule;
  }
  return match;
}
