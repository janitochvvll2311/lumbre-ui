/**
 * Shared lexical profiles for the opt-in editor language services.
 *
 * They describe only comments, strings and a few opaque regions: enough to
 * skip lexical constructs without shipping a parser. Diagnostics and document
 * symbols keep their own language-specific rules on top of this table.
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
  /** Scans `${...}` expressions inside the literal, as in template strings. */
  template?: boolean;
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
  /** Skips JavaScript and TypeScript regular expression literals. */
  regex?: boolean;
  /** Block comments can nest, as in Rust, Swift and Kotlin. */
  nestedBlockComments?: boolean;
  /** Heredoc forms supported by the language. */
  heredocs?: 'shell' | 'php' | 'ruby';
  /** Skips Lua long bracket strings and long comments. */
  longBrackets?: boolean;
  /** Skips raw string forms with a language-specific syntax. */
  rawStrings?: 'rust' | 'cpp' | 'csharp' | 'swift';
  /** Skips preprocessor directives, including backslash continuations. */
  preprocessor?: boolean;
  /** Treats the contents of `url(...)` as opaque. */
  cssUrl?: boolean;
  /** Masks YAML block scalar bodies. */
  blockScalars?: 'yaml';
  /** Distinguishes Rust character literals from lifetimes. */
  charLiterals?: boolean;
  /** Skips Ruby percent literals such as `%q{}` and `%w[]`. */
  percentLiterals?: boolean;
  /** Skips Ruby `=begin`/`=end` comments. */
  embeddedComments?: boolean;
  /** Skips PostgreSQL dollar-quoted strings. */
  dollarStrings?: boolean;
  /** Scans JSX tags in addition to lexical checks. */
  jsx?: boolean;
}

const SINGLE_QUOTE: CodeStringRule = { open: "'", close: "'", escape: true };
const DOUBLE_QUOTE: CodeStringRule = { open: '"', close: '"', escape: true };
const SQL_SINGLE_QUOTE: CodeStringRule = { open: "'", close: "'", escape: true, doubled: true };
const YAML_SINGLE_QUOTE: CodeStringRule = { open: "'", close: "'", doubled: true };
const LITERAL_SINGLE_QUOTE: CodeStringRule = { open: "'", close: "'" };
const BACKTICK: CodeStringRule = { open: '`', close: '`', escape: true, multiline: true };
const TEMPLATE_BACKTICK: CodeStringRule = {
  open: '`',
  close: '`',
  escape: true,
  multiline: true,
  template: true,
};
const RAW_BACKTICK: CodeStringRule = { open: '`', close: '`', multiline: true };
const TRIPLE_DOUBLE: CodeStringRule = { open: '"""', close: '"""', escape: true, multiline: true };
const TRIPLE_SINGLE: CodeStringRule = { open: "'''", close: "'''", escape: true, multiline: true };
const LITERAL_TRIPLE_SINGLE: CodeStringRule = {
  open: "'''",
  close: "'''",
  multiline: true,
};
const C_SHARP_RAW: CodeStringRule = { open: '"""', close: '"""', multiline: true };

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
  javascript: { ...cLike([SINGLE_QUOTE, DOUBLE_QUOTE, TEMPLATE_BACKTICK]), regex: true },
  typescript: { ...cLike([SINGLE_QUOTE, DOUBLE_QUOTE, TEMPLATE_BACKTICK]), regex: true },
  lit: { ...cLike([SINGLE_QUOTE, DOUBLE_QUOTE, TEMPLATE_BACKTICK]), regex: true },
  jsx: { ...cLike([SINGLE_QUOTE, DOUBLE_QUOTE, TEMPLATE_BACKTICK]), regex: true, jsx: true },
  tsx: { ...cLike([SINGLE_QUOTE, DOUBLE_QUOTE, TEMPLATE_BACKTICK]), regex: true, jsx: true },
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
  css: {
    blockComments: [C_BLOCK],
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
    cssUrl: true,
  },
  scss: {
    lineComments: ['//'],
    blockComments: [C_BLOCK],
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
    cssUrl: true,
  },
  markdown: { fences: true },
  shell: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [LITERAL_SINGLE_QUOTE, DOUBLE_QUOTE, BACKTICK],
    brackets: true,
    heredocs: 'shell',
  },
  sql: {
    lineComments: ['--'],
    blockComments: [C_BLOCK],
    strings: [SQL_SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
    dollarStrings: true,
  },
  yaml: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [YAML_SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
    blockScalars: 'yaml',
  },
  toml: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [TRIPLE_DOUBLE, LITERAL_TRIPLE_SINGLE, LITERAL_SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
  },
  diff: { diff: true },
  python: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [TRIPLE_DOUBLE, TRIPLE_SINGLE, SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
  },
  rust: {
    ...cLike([DOUBLE_QUOTE]),
    nestedBlockComments: true,
    rawStrings: 'rust',
    charLiterals: true,
  },
  go: {
    lineComments: ['//'],
    blockComments: [C_BLOCK],
    strings: [DOUBLE_QUOTE, SINGLE_QUOTE, RAW_BACKTICK],
    brackets: true,
  },
  java: cLike(),
  c: { ...cLike(), preprocessor: true, rawStrings: 'cpp' },
  cpp: { ...cLike(), preprocessor: true, rawStrings: 'cpp' },
  csharp: {
    ...cLike([C_SHARP_RAW, SINGLE_QUOTE, DOUBLE_QUOTE]),
    rawStrings: 'csharp',
  },
  php: {
    lineComments: ['//', '#'],
    lineCommentBoundary: true,
    blockComments: [C_BLOCK],
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE, BACKTICK],
    brackets: true,
    heredocs: 'php',
  },
  ruby: {
    lineComments: ['#'],
    lineCommentBoundary: true,
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE, BACKTICK],
    brackets: true,
    heredocs: 'ruby',
    percentLiterals: true,
    embeddedComments: true,
  },
  swift: {
    lineComments: ['//'],
    blockComments: [C_BLOCK],
    strings: [TRIPLE_DOUBLE, DOUBLE_QUOTE],
    brackets: true,
    nestedBlockComments: true,
    rawStrings: 'swift',
  },
  kotlin: {
    ...cLike([TRIPLE_DOUBLE, SINGLE_QUOTE, DOUBLE_QUOTE]),
    nestedBlockComments: true,
  },
  lua: {
    lineComments: ['--'],
    strings: [SINGLE_QUOTE, DOUBLE_QUOTE],
    brackets: true,
    longBrackets: true,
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
    brackets: false,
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
    brackets: false,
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
