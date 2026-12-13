import type { CodeRegion } from './regions.js';
import type { CodeTokenType } from './tokens.js';

/** A string literal pattern with delimiters longer than one character. */
export interface CodeStringPattern {
  /** Opening delimiter. */
  open: string;
  /** Closing delimiter. */
  close: string;
  /** Allows the literal to span lines. */
  multiline?: boolean;
  /** Honors a backslash escape. */
  escape?: boolean;
  /** Treats a doubled closing delimiter as an escaped delimiter. */
  doubled?: boolean;
}

/** Markers that enclose code interpolated inside a string literal. */
export interface CodeStringInterpolation {
  /** Sequence that opens the embedded code, such as `${`. */
  open: string;
  /** Sequence that closes the embedded code, such as `}`. */
  close: string;
}

/** String literal that contains interpolated code. */
export interface CodeInterpolatedString extends CodeStringPattern {
  /** Interpolation markers; the first match wins. */
  interpolations: readonly CodeStringInterpolation[];
  /** Prefix for simple variables without braces, such as `$name`. */
  variables?: string;
  /** Treats a doubled interpolation marker as literal text, as in C# `{{`. */
  doubledInterpolation?: boolean;
}

/** Lexical context needed to find interpolated regions in a source. */
export interface InterpolationContext {
  /** Language id for the embedded code. */
  language: string;
  /** String patterns that contain interpolation. */
  patterns: readonly CodeInterpolatedString[];
  /** Single-character string delimiters to skip. */
  strings?: readonly string[];
  /** Multi-character string patterns to skip. */
  stringRules?: readonly CodeStringPattern[];
  /** Line comment prefixes to skip. */
  lineComments?: readonly string[];
  /** Only treats a line comment as a comment at the start or after whitespace. */
  lineCommentBoundary?: boolean;
  /** Block comment delimiters to skip. */
  blockComment?: readonly [string, string];
  /** Skips regular expression literals. */
  regex?: boolean;
  /** Allows every single-character string to span lines. */
  multilineStrings?: boolean;
  /** String delimiters that may span lines. */
  multilineQuotes?: readonly string[];
  /** Treats a doubled quote as an escaped quote, as in SQL. */
  doubleQuoteEscape?: boolean;
}

const VARIABLE_NAME = /(?:[A-Za-z_]\w*|\d+|[?@*#!$%-])/y;

function matchAt(pattern: RegExp, source: string, index: number): string {
  pattern.lastIndex = index;
  return pattern.exec(source)?.[0] ?? '';
}

function scanString(
  source: string,
  index: number,
  open: string,
  close: string,
  multiline: boolean,
  escape: boolean,
  doubled: boolean,
): number {
  let cursor = index + open.length;

  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (escape && character === '\\') {
      cursor += 2;
      continue;
    }
    if (doubled && source.startsWith(close, cursor)) {
      if (source.startsWith(close, cursor + close.length)) {
        cursor += close.length * 2;
        continue;
      }
    }
    if (source.startsWith(close, cursor)) return cursor + close.length;
    if (!multiline && character === '\n') return cursor;
    cursor += 1;
  }

  return cursor;
}

function isRegexAllowed(source: string, index: number): boolean {
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(source.charAt(cursor))) cursor -= 1;
  if (cursor < 0) return true;
  return '([{,;:=!&|?+-*%^~<>'.includes(source.charAt(cursor));
}

function skipRegex(source: string, index: number): number | undefined {
  let cursor = index + 1;
  let inClass = false;

  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === '\n') return undefined;
    if (character === '[') inClass = true;
    else if (character === ']') inClass = false;
    else if (character === '/' && !inClass) {
      cursor += 1;
      while (cursor < source.length && /[a-z]/i.test(source.charAt(cursor))) cursor += 1;
      return cursor;
    }
    cursor += 1;
  }

  return undefined;
}

function multilineString(context: InterpolationContext, quote: string): boolean {
  return context.multilineStrings === true || context.multilineQuotes?.includes(quote) === true;
}

function matchStringPattern(
  source: string,
  index: number,
  patterns: readonly CodeStringPattern[],
): CodeStringPattern | undefined {
  let match: CodeStringPattern | undefined;
  for (const pattern of patterns) {
    if (!source.startsWith(pattern.open, index)) continue;
    if (!match || pattern.open.length > match.open.length) match = pattern;
  }
  return match;
}

function pushRegion(
  regions: CodeRegion[],
  start: number,
  end: number,
  token?: CodeTokenType,
  language?: string,
): void {
  if (end <= start) return;
  regions.push(token ? { start, end, token } : { start, end, language });
}

/**
 * Finds the end of an interpolated expression, skipping strings, comments and
 * brackets nested inside it. `close.length` seeds the depth so multi-character
 * markers such as `$((...))` close after both characters.
 */
function interpolationEnd(source: string, index: number, close: string): number {
  const first = close.charAt(0);
  const openCharacter = first === '}' ? '{' : first === ')' ? '(' : '';
  let depth = close.length;
  let cursor = index;

  while (cursor < source.length) {
    const character = source.charAt(cursor);

    if (character === "'" || character === '"' || character === '`') {
      cursor = scanString(source, cursor, character, character, character === '`', true, false);
      continue;
    }
    if (character === '/' && source.charAt(cursor + 1) === '/') {
      const end = source.indexOf('\n', cursor);
      cursor = end === -1 ? source.length : end;
      continue;
    }
    if (character === '/' && source.charAt(cursor + 1) === '*') {
      const end = source.indexOf('*/', cursor + 2);
      cursor = end === -1 ? source.length : end + 2;
      continue;
    }
    if (character === '/' && isRegexAllowed(source, cursor)) {
      const end = skipRegex(source, cursor);
      if (end !== undefined) {
        cursor = end;
        continue;
      }
    }

    if (openCharacter && character === openCharacter) {
      depth += 1;
    } else if (character === first) {
      depth -= 1;
      if (depth <= 0) return cursor + 1;
    }
    cursor += 1;
  }

  return source.length;
}

function interpolationAt(
  source: string,
  index: number,
  patterns: readonly CodeInterpolatedString[],
): CodeInterpolatedString | undefined {
  let match: CodeInterpolatedString | undefined;
  for (const pattern of patterns) {
    if (!source.startsWith(pattern.open, index)) continue;
    // A letter prefix such as Python's `f"` must start a token, not an identifier.
    if (/^\w/.test(pattern.open) && index > 0 && /[\w$]/.test(source.charAt(index - 1))) continue;
    if (!match || pattern.open.length > match.open.length) match = pattern;
  }
  return match;
}

function collectInterpolated(
  regions: CodeRegion[],
  source: string,
  index: number,
  pattern: CodeInterpolatedString,
  language: string,
): number {
  const { open, close } = pattern;
  pushRegion(regions, index, index + open.length, 'punctuation');
  let cursor = index + open.length;
  let literalStart = cursor;

  while (cursor < source.length) {
    const character = source.charAt(cursor);

    if (
      pattern.doubledInterpolation &&
      (character === '{' || character === '}') &&
      source.charAt(cursor + 1) === character
    ) {
      cursor += 2;
      continue;
    }

    const interpolation = pattern.interpolations.find((entry) =>
      source.startsWith(entry.open, cursor),
    );
    if (interpolation) {
      pushRegion(regions, literalStart, cursor, 'string');
      pushRegion(regions, cursor, cursor + interpolation.open.length, 'operator');
      const start = cursor + interpolation.open.length;
      const end = interpolationEnd(source, start, interpolation.close);
      const contentEnd = Math.max(start, end - interpolation.close.length);
      pushRegion(regions, start, contentEnd, undefined, language);
      pushRegion(regions, contentEnd, end, 'operator');
      cursor = end;
      literalStart = cursor;
      continue;
    }

    if (pattern.variables && source.startsWith(pattern.variables, cursor)) {
      const name = matchAt(VARIABLE_NAME, source, cursor + pattern.variables.length);
      if (name) {
        pushRegion(regions, literalStart, cursor, 'string');
        pushRegion(regions, cursor, cursor + pattern.variables.length + name.length, 'variable');
        cursor += pattern.variables.length + name.length;
        literalStart = cursor;
        continue;
      }
    }

    if (pattern.escape && character === '\\') {
      cursor += 2;
      continue;
    }
    if (source.startsWith(close, cursor)) {
      pushRegion(regions, literalStart, cursor, 'string');
      pushRegion(regions, cursor, cursor + close.length, 'punctuation');
      return cursor + close.length;
    }
    if (pattern.multiline !== true && character === '\n') {
      pushRegion(regions, literalStart, cursor, 'string');
      return cursor;
    }
    cursor += 1;
  }

  pushRegion(regions, literalStart, cursor, 'string');
  return cursor;
}

/**
 * Splits a source into literal string segments and interpolated code regions.
 *
 * This is the single source of truth for interpolation boundaries: highlighters
 * delegate each region and diagnostics reuse the same offsets.
 */
export function interpolationRegions(source: string, context: InterpolationContext): CodeRegion[] {
  if (!context.patterns.length) return [];

  const regions: CodeRegion[] = [];
  const stringPatterns = [...(context.stringRules ?? [])].sort(
    (a, b) => b.open.length - a.open.length,
  );
  const lineComments = [...(context.lineComments ?? [])].sort((a, b) => b.length - a.length);
  const strings = new Set(context.strings ?? []);
  const [blockStart, blockEnd] = context.blockComment ?? [];
  let index = 0;

  while (index < source.length) {
    if (blockStart && blockEnd && source.startsWith(blockStart, index)) {
      const end = source.indexOf(blockEnd, index + blockStart.length);
      index = end === -1 ? source.length : end + blockEnd.length;
      continue;
    }

    const lineComment = lineComments.find(
      (prefix) =>
        source.startsWith(prefix, index) &&
        (!context.lineCommentBoundary || index === 0 || /\s/.test(source.charAt(index - 1))),
    );
    if (lineComment) {
      const end = source.indexOf('\n', index);
      index = end === -1 ? source.length : end;
      continue;
    }

    const interpolated = interpolationAt(source, index, context.patterns);
    if (interpolated) {
      index = collectInterpolated(regions, source, index, interpolated, context.language);
      continue;
    }

    const pattern = matchStringPattern(source, index, stringPatterns);
    if (pattern) {
      index = scanString(
        source,
        index,
        pattern.open,
        pattern.close,
        pattern.multiline ?? false,
        pattern.escape ?? false,
        pattern.doubled ?? false,
      );
      continue;
    }

    const character = source.charAt(index);
    if (strings.has(character)) {
      index = scanString(
        source,
        index,
        character,
        character,
        multilineString(context, character),
        true,
        context.doubleQuoteEscape ?? false,
      );
      continue;
    }

    if (context.regex && character === '/' && isRegexAllowed(source, index)) {
      const end = skipRegex(source, index);
      if (end !== undefined) {
        index = end;
        continue;
      }
    }

    index += 1;
  }

  return regions;
}

function fString(open: string, close: string, multiline = false): CodeInterpolatedString {
  return {
    open,
    close,
    multiline,
    escape: true,
    doubledInterpolation: true,
    interpolations: [{ open: '{', close: '}' }],
  };
}

/** Python accepts every casing of the `f`, `rf` and `fr` prefixes. */
function caseVariants(prefix: string): string[] {
  let variants = [''];
  for (const letter of prefix) {
    variants = variants.flatMap((value) => [
      value + letter.toLowerCase(),
      value + letter.toUpperCase(),
    ]);
  }
  return [...new Set(variants)];
}

function pythonFStrings(): CodeInterpolatedString[] {
  const patterns: CodeInterpolatedString[] = [];
  for (const prefix of ['f', 'rf', 'fr']) {
    for (const variant of caseVariants(prefix)) {
      patterns.push(
        fString(`${variant}"""`, '"""', true),
        fString(`${variant}'''`, "'''", true),
        fString(`${variant}"`, '"'),
        fString(`${variant}'`, "'"),
      );
    }
  }
  return patterns;
}

/** Interpolated string rules shared by highlighters and diagnostics. */
export const INTERPOLATED_STRINGS: Record<string, readonly CodeInterpolatedString[]> = {
  javascript: [
    {
      open: '`',
      close: '`',
      multiline: true,
      escape: true,
      interpolations: [{ open: '${', close: '}' }],
    },
  ],
  typescript: [
    {
      open: '`',
      close: '`',
      multiline: true,
      escape: true,
      interpolations: [{ open: '${', close: '}' }],
    },
  ],
  python: pythonFStrings(),
  ruby: [
    {
      open: '"',
      close: '"',
      escape: true,
      variables: '$',
      interpolations: [{ open: '#{', close: '}' }],
    },
    {
      open: '`',
      close: '`',
      escape: true,
      variables: '$',
      interpolations: [{ open: '#{', close: '}' }],
    },
  ],
  php: [
    {
      open: '"',
      close: '"',
      escape: true,
      variables: '$',
      interpolations: [
        { open: '{$', close: '}' },
        { open: '${', close: '}' },
      ],
    },
  ],
  shell: [
    {
      open: '"',
      close: '"',
      escape: true,
      variables: '$',
      interpolations: [
        { open: '${', close: '}' },
        { open: '$((', close: '))' },
      ],
    },
    {
      open: '`',
      close: '`',
      escape: true,
      variables: '$',
      interpolations: [
        { open: '${', close: '}' },
        { open: '$((', close: '))' },
      ],
    },
  ],
  scss: [
    { open: '"', close: '"', escape: true, interpolations: [{ open: '#{', close: '}' }] },
    { open: "'", close: "'", escape: true, interpolations: [{ open: '#{', close: '}' }] },
  ],
  csharp: [
    {
      open: '$@"',
      close: '"',
      multiline: true,
      doubled: true,
      doubledInterpolation: true,
      interpolations: [{ open: '{', close: '}' }],
    },
    {
      open: '@$"',
      close: '"',
      multiline: true,
      doubled: true,
      doubledInterpolation: true,
      interpolations: [{ open: '{', close: '}' }],
    },
    {
      open: '$"',
      close: '"',
      escape: true,
      doubledInterpolation: true,
      interpolations: [{ open: '{', close: '}' }],
    },
  ],
  swift: [
    {
      open: '"""',
      close: '"""',
      multiline: true,
      escape: true,
      interpolations: [{ open: '\\(', close: ')' }],
    },
    {
      open: '"',
      close: '"',
      escape: true,
      interpolations: [{ open: '\\(', close: ')' }],
    },
  ],
  kotlin: [
    {
      open: '"""',
      close: '"""',
      multiline: true,
      variables: '$',
      interpolations: [{ open: '${', close: '}' }],
    },
    {
      open: '"',
      close: '"',
      escape: true,
      variables: '$',
      interpolations: [{ open: '${', close: '}' }],
    },
  ],
};
