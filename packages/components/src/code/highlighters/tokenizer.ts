import type { CodeHighlighter, CodeLine, CodeTokenType } from '../tokens.js';
import { createRoutedHighlighter, type CodeRegion } from '../regions.js';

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

/** Declarative definition for the built-in highlighter scanner. */
export interface CodeHighlighterDefinition {
  /** Unique identifier. */
  id: string;
  /** Canonical language ids handled by this highlighter. */
  languages: readonly string[];
  /** Higher values are tried first. */
  priority?: number;
  /** Reserved words. */
  keywords?: readonly string[];
  /** Built-in or primitive type names. */
  types?: readonly string[];
  /** Constants such as `null`, `undefined` or `NaN`. */
  constants?: readonly string[];
  /** Line comment prefixes. */
  lineComments?: readonly string[];
  /** Requires a whitespace (or start of source) before a line comment. */
  lineCommentBoundary?: boolean;
  /** Block comment delimiters. */
  blockComment?: readonly [string, string];
  /** Quote characters that start a string. */
  strings?: readonly string[];
  /** Multi-character string patterns; longest match wins. */
  stringRules?: readonly CodeStringPattern[];
  /** Treats a doubled quote as an escaped quote, as in SQL. */
  doubleQuoteEscape?: boolean;
  /** Allows every string quote to span lines, as in template literals. */
  multilineStrings?: boolean;
  /** Quote characters that may span lines even when `multilineStrings` is unset. */
  multilineQuotes?: readonly string[];
  /** Scans regular expression literals and emits `regex` tokens. */
  regex?: boolean;
  /** Marks identifiers followed by `(` as functions. */
  functions?: boolean;
  /** Marks the identifier after these words as a function, as in Ruby `def`. */
  functionDeclarations?: readonly string[];
  /** Marks declared and PascalCase identifiers as types. */
  typeNames?: boolean;
  /** String literals that contain interpolated code. */
  interpolatedStrings?: readonly CodeInterpolatedString[];
  /** Marks identifiers after `.` as properties. */
  properties?: boolean;
  /** Marks `$name`, `${name}`, `$1` and similar variables. */
  variables?: boolean;
  /** Marks `@media`, `@supports` and similar at-rules as keywords. */
  atRules?: boolean;
  /** Marks `@Annotation` and similar decorators as metadata. */
  decorators?: boolean;
  /** Marks preprocessor directives at the start of a line as metadata. */
  preprocessor?: boolean;
  /** Language words are case-insensitive. */
  caseInsensitive?: boolean;
  /** Identifier pattern. Defaults to JavaScript-like identifiers. */
  identifierPattern?: RegExp;
  /** Number pattern. */
  numberPattern?: RegExp;
  /** Optional unit suffix for numbers, as in CSS. */
  numberUnitPattern?: RegExp;
  /** Marks object keys in JSON as properties. */
  jsonKeys?: boolean;
  /** Enables the HTML/XML tag scanner. */
  markup?: boolean;
  /** Enables the line-based diff scanner. */
  diff?: boolean;
  /** Marks identifiers followed by `:` inside a block as properties. */
  blockScopedProperties?: boolean;
  /** Marks identifiers outside a block as selectors. */
  selectors?: boolean;
  /** Marks hash colors as numbers. */
  hashColors?: boolean;
}

const DEFAULT_IDENTIFIER = /[A-Za-z_$][\w$]*/y;
const DEFAULT_NUMBER =
  /(?:0[xX][\da-fA-F](?:_?[\da-fA-F])*|0[bB][01](?:_?[01])*|0[oO][0-7](?:_?[0-7])*|(?:\d(?:_?\d)*(?:\.(?:\d(?:_?\d)*)?)?|\.\d(?:_?\d)*)(?:[eE][+-]?\d(?:_?\d)*)?n?)/y;
const MARKUP_NAME = /[A-Za-z][\w:.-]*/y;
const MARKUP_ATTRIBUTE = /[A-Za-z_:][\w:.-]*/y;
const MARKUP_ENTITY = /&(?:[A-Za-z][\w-]*|#\d+|#x[\da-fA-F]+);/g;
const HASH_COLOR = /#[\da-fA-F]{3,8}\b/y;
const VARIABLE_NAME = /(?:[A-Za-z_]\w*|\d+|[?@*#!$%-])/y;

function sticky(pattern: RegExp): RegExp {
  return new RegExp(pattern.source, `${pattern.flags.replace(/[gy]/g, '')}y`);
}

function matchAt(pattern: RegExp, source: string, index: number): string {
  pattern.lastIndex = index;
  return pattern.exec(source)?.[0] ?? '';
}

function isDigit(value: string | undefined): boolean {
  return value != null && value >= '0' && value <= '9';
}

class TokenBuilder {
  readonly lines: CodeLine[] = [[]];

  private get current(): CodeLine {
    return this.lines[this.lines.length - 1]!;
  }

  push(type: CodeTokenType, value: string): void {
    if (!value) return;
    const previous = this.current[this.current.length - 1];
    if (previous && previous.type === type) previous.value += value;
    else this.current.push({ type, value });
  }

  newline(): void {
    this.lines.push([]);
  }

  pushMultiline(type: CodeTokenType, value: string): void {
    const parts = value.split('\n');
    parts.forEach((part, index) => {
      this.push(type, part);
      if (index < parts.length - 1) this.newline();
    });
  }
}

function wordSet(words: readonly string[] | undefined, caseInsensitive: boolean): Set<string> {
  return new Set((words ?? []).map((word) => (caseInsensitive ? word.toLowerCase() : word)));
}

function nextNonSpace(source: string, index: number): string {
  let cursor = index;
  while (cursor < source.length && (source[cursor] === ' ' || source[cursor] === '\t')) cursor += 1;
  return source[cursor] ?? '';
}

function previousNonSpace(source: string, index: number): string {
  let cursor = index - 1;
  while (cursor >= 0 && (source[cursor] === ' ' || source[cursor] === '\t')) cursor -= 1;
  return cursor >= 0 ? (source[cursor] ?? '') : '';
}

function previousWord(source: string, index: number): string {
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(source.charAt(cursor))) cursor -= 1;
  if (cursor < 0 || !/[A-Za-z_$]/.test(source.charAt(cursor))) return '';
  let start = cursor;
  while (start >= 0 && /[\w$]/.test(source.charAt(start))) start -= 1;
  return source.slice(start + 1, cursor + 1);
}

function followedByColon(source: string, index: number): boolean {
  let cursor = index;
  while (cursor < source.length && /[ \t]/.test(source.charAt(cursor))) cursor += 1;
  if (source.charAt(cursor) === '?') {
    cursor += 1;
    while (cursor < source.length && /[ \t]/.test(source.charAt(cursor))) cursor += 1;
  }
  return source.charAt(cursor) === ':';
}

const DECLARATION_WORDS = new Set([
  'class',
  'interface',
  'enum',
  'type',
  'struct',
  'trait',
  'record',
  'protocol',
  'object',
  'namespace',
  'extends',
  'implements',
  'new',
]);

const PASCAL_CASE = /^[A-Z][A-Za-z0-9_]*$/;

const REGEX_PREFIX_WORDS = new Set([
  'await',
  'case',
  'delete',
  'do',
  'else',
  'in',
  'instanceof',
  'new',
  'of',
  'return',
  'throw',
  'typeof',
  'void',
  'yield',
]);

function isRegexAllowed(source: string, index: number): boolean {
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(source.charAt(cursor))) cursor -= 1;
  if (cursor < 0) return true;

  const previous = source.charAt(cursor);
  if ('([{,;:=!&|?+-*%^~<>'.includes(previous)) return true;
  if (!/[A-Za-z_$]/.test(previous)) return false;

  let start = cursor;
  while (start >= 0 && /[\w$]/.test(source.charAt(start))) start -= 1;
  return REGEX_PREFIX_WORDS.has(source.slice(start + 1, cursor + 1));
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

function multilineString(definition: CodeHighlighterDefinition, quote: string): boolean {
  return (
    definition.multilineStrings === true || definition.multilineQuotes?.includes(quote) === true
  );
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

function isLineStart(source: string, index: number): boolean {
  let cursor = index - 1;
  while (cursor >= 0 && source.charAt(cursor) !== '\n') {
    if (!/\s/.test(source.charAt(cursor))) return false;
    cursor -= 1;
  }
  return true;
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
  definition: CodeHighlighterDefinition,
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
      pushRegion(regions, start, contentEnd, undefined, definition.id);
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
    if (pattern.doubled && source.startsWith(close, cursor)) {
      if (source.startsWith(close, cursor + close.length)) {
        cursor += close.length * 2;
        continue;
      }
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
 * This is the single source of truth for interpolation boundaries: the
 * highlighter delegates each region and diagnostics can reuse the same offsets.
 */
export function interpolationRegions(
  source: string,
  definition: CodeHighlighterDefinition,
): CodeRegion[] {
  const patterns = definition.interpolatedStrings ?? [];
  if (!patterns.length) return [];

  const regions: CodeRegion[] = [];
  const stringPatterns = [...(definition.stringRules ?? [])].sort(
    (a, b) => b.open.length - a.open.length,
  );
  const lineComments = [...(definition.lineComments ?? [])].sort((a, b) => b.length - a.length);
  const strings = new Set(definition.strings ?? []);
  const [blockStart, blockEnd] = definition.blockComment ?? [];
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
        (!definition.lineCommentBoundary || index === 0 || /\s/.test(source.charAt(index - 1))),
    );
    if (lineComment) {
      const end = source.indexOf('\n', index);
      index = end === -1 ? source.length : end;
      continue;
    }

    const interpolated = interpolationAt(source, index, patterns);
    if (interpolated) {
      index = collectInterpolated(regions, source, index, interpolated, definition);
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
        multilineString(definition, character),
        true,
        definition.doubleQuoteEscape ?? false,
      );
      continue;
    }

    if (definition.regex && character === '/' && isRegexAllowed(source, index)) {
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

function preprocessorEnd(source: string, index: number): number {
  let cursor = index;
  while (cursor < source.length) {
    const lineEnd = source.indexOf('\n', cursor);
    const end = lineEnd === -1 ? source.length : lineEnd;
    let backslashes = 0;
    for (
      let position = end - 1;
      position >= cursor && source.charAt(position) === '\\';
      position -= 1
    ) {
      backslashes += 1;
    }
    if (backslashes % 2 === 1 && lineEnd !== -1) {
      cursor = lineEnd + 1;
      continue;
    }
    return end;
  }
  return cursor;
}

function tokenizeDiff(source: string): CodeLine[] {
  return source.split('\n').map((line) => {
    if (!line) return [];
    let type: CodeTokenType = 'plain';
    if (/^(diff |index |--- |\+\+\+ |@@|new file|deleted file|similarity |rename )/.test(line)) {
      type = 'meta';
    } else if (line.startsWith('+')) {
      type = 'inserted';
    } else if (line.startsWith('-')) {
      type = 'deleted';
    }
    return [{ type, value: line }];
  });
}

function tokenizeMarkup(source: string): CodeLine[] {
  const builder = new TokenBuilder();
  let index = 0;

  function pushText(text: string): void {
    let last = 0;
    for (const match of text.matchAll(MARKUP_ENTITY)) {
      if (match.index > last) builder.pushMultiline('plain', text.slice(last, match.index));
      builder.push('constant', match[0]);
      last = match.index + match[0].length;
    }
    if (last < text.length) builder.pushMultiline('plain', text.slice(last));
  }

  while (index < source.length) {
    if (source.startsWith('<!--', index)) {
      const end = source.indexOf('-->', index + 4);
      const next = end === -1 ? source.length : end + 3;
      builder.pushMultiline('comment', source.slice(index, next));
      index = next;
      continue;
    }

    if (source.startsWith('<![CDATA[', index)) {
      const end = source.indexOf(']]>', index + 9);
      const next = end === -1 ? source.length : end + 3;
      builder.pushMultiline('meta', source.slice(index, next));
      index = next;
      continue;
    }

    if (source[index] === '<' && (source[index + 1] === '!' || source[index + 1] === '?')) {
      const end = source.indexOf('>', index + 2);
      const next = end === -1 ? source.length : end + 1;
      builder.pushMultiline('meta', source.slice(index, next));
      index = next;
      continue;
    }

    const startsTag =
      source[index] === '<' &&
      (source[index + 1] === '/' || /[A-Za-z]/.test(source[index + 1] ?? ''));

    if (startsTag) {
      let cursor = index + 1;
      if (source[cursor] === '/') {
        builder.push('punctuation', '</');
        cursor += 1;
      } else {
        builder.push('punctuation', '<');
      }

      const name = matchAt(MARKUP_NAME, source, cursor);
      if (name) {
        builder.push('tag', name);
        cursor += name.length;
      }

      while (cursor < source.length) {
        const char = source[cursor]!;
        if (char === '>') {
          builder.push('punctuation', '>');
          cursor += 1;
          break;
        }
        if (char === '/' && source[cursor + 1] === '>') {
          builder.push('punctuation', '/>');
          cursor += 2;
          break;
        }
        if (char === ' ' || char === '\t' || char === '\n' || char === '\r') {
          const start = cursor;
          while (cursor < source.length && /[\s]/.test(source[cursor] ?? '')) {
            cursor += 1;
          }
          builder.pushMultiline('plain', source.slice(start, cursor));
          continue;
        }
        if (char === '=') {
          builder.push('operator', '=');
          cursor += 1;
          continue;
        }
        if (char === '"' || char === "'") {
          const quote = char;
          let end = cursor + 1;
          while (end < source.length) {
            if (source[end] === quote) {
              end += 1;
              break;
            }
            end += 1;
          }
          builder.pushMultiline('string', source.slice(cursor, end));
          cursor = end;
          continue;
        }

        const attribute = matchAt(MARKUP_ATTRIBUTE, source, cursor);
        if (attribute) {
          builder.push('attribute', attribute);
          cursor += attribute.length;
          continue;
        }

        builder.push('punctuation', char);
        cursor += 1;
      }

      index = cursor;
      continue;
    }

    const nextTag = source.indexOf('<', index + 1);
    const end = nextTag === -1 ? source.length : nextTag;
    pushText(source.slice(index, end));
    index = end;
  }

  return builder.lines;
}

function tokenizeGeneric(source: string, definition: CodeHighlighterDefinition): CodeLine[] {
  const builder = new TokenBuilder();
  const caseInsensitive = definition.caseInsensitive ?? false;
  const keywords = wordSet(definition.keywords, caseInsensitive);
  const types = wordSet(definition.types, caseInsensitive);
  const constants = wordSet(definition.constants, caseInsensitive);
  const identifierPattern = sticky(definition.identifierPattern ?? DEFAULT_IDENTIFIER);
  const numberPattern = sticky(definition.numberPattern ?? DEFAULT_NUMBER);
  const unitPattern = definition.numberUnitPattern
    ? sticky(definition.numberUnitPattern)
    : undefined;
  const lineComments = [...(definition.lineComments ?? [])].sort((a, b) => b.length - a.length);
  const strings = new Set(definition.strings ?? []);
  const stringPatterns = [...(definition.stringRules ?? [])].sort(
    (a, b) => b.open.length - a.open.length,
  );
  const [blockStart, blockEnd] = definition.blockComment ?? [];
  let braceDepth = 0;
  let index = 0;

  while (index < source.length) {
    const char = source[index]!;

    if (char === '\n') {
      builder.newline();
      index += 1;
      continue;
    }

    if (char === ' ' || char === '\t' || char === '\r') {
      const start = index;
      while (index < source.length && /[ \t\r]/.test(source[index] ?? '')) index += 1;
      builder.push('plain', source.slice(start, index));
      continue;
    }

    if (definition.preprocessor && char === '#' && isLineStart(source, index)) {
      const end = preprocessorEnd(source, index);
      builder.pushMultiline('meta', source.slice(index, end));
      index = end;
      continue;
    }

    if (blockStart && blockEnd && source.startsWith(blockStart, index)) {
      const end = source.indexOf(blockEnd, index + blockStart.length);
      const next = end === -1 ? source.length : end + blockEnd.length;
      builder.pushMultiline('comment', source.slice(index, next));
      index = next;
      continue;
    }

    const lineComment = lineComments.find(
      (prefix) =>
        source.startsWith(prefix, index) &&
        (!definition.lineCommentBoundary || index === 0 || /\s/.test(source[index - 1] ?? '')),
    );
    if (lineComment) {
      const end = source.indexOf('\n', index);
      const next = end === -1 ? source.length : end;
      builder.push('comment', source.slice(index, next));
      index = next;
      continue;
    }

    if (definition.regex && char === '/' && isRegexAllowed(source, index)) {
      const end = skipRegex(source, index);
      if (end !== undefined) {
        builder.push('regex', source.slice(index, end));
        index = end;
        continue;
      }
    }

    const pattern = matchStringPattern(source, index, stringPatterns);
    if (pattern) {
      const end = scanString(
        source,
        index,
        pattern.open,
        pattern.close,
        pattern.multiline ?? false,
        pattern.escape ?? false,
        pattern.doubled ?? false,
      );
      builder.pushMultiline('string', source.slice(index, end));
      index = end;
      continue;
    }

    if (strings.has(char)) {
      const end = scanString(
        source,
        index,
        char,
        char,
        multilineString(definition, char),
        true,
        definition.doubleQuoteEscape ?? false,
      );
      const text = source.slice(index, end);
      const isKey = definition.jsonKeys && char === '"' && nextNonSpace(source, end) === ':';
      builder.pushMultiline(isKey ? 'property' : 'string', text);
      index = end;
      continue;
    }

    if (isDigit(char) || (char === '.' && isDigit(source[index + 1]))) {
      const number = matchAt(numberPattern, source, index);
      if (number) {
        let end = index + number.length;
        const unit = unitPattern ? matchAt(unitPattern, source, end) : '';
        if (unit) end += unit.length;
        builder.push('number', source.slice(index, end));
        index = end;
        continue;
      }
    }

    if (definition.atRules && char === '@') {
      const name = matchAt(identifierPattern, source, index + 1);
      if (name) {
        builder.push('keyword', `@${name}`);
        index += name.length + 1;
        continue;
      }
    }

    if (definition.decorators && char === '@') {
      const name = matchAt(identifierPattern, source, index + 1);
      if (name) {
        builder.push('meta', `@${name}`);
        index += name.length + 1;
        continue;
      }
    }

    if (definition.variables && char === '$') {
      if (source[index + 1] === '{') {
        const end = source.indexOf('}', index + 2);
        const next = end === -1 ? source.length : end + 1;
        builder.push('variable', source.slice(index, next));
        index = next;
        continue;
      }

      const name = matchAt(VARIABLE_NAME, source, index + 1);
      if (name) {
        builder.push('variable', `$${name}`);
        index += name.length + 1;
        continue;
      }

      builder.push('variable', char);
      index += 1;
      continue;
    }

    if (definition.hashColors && char === '#') {
      const color = matchAt(HASH_COLOR, source, index);
      if (color) {
        builder.push('number', color);
        index += color.length;
        continue;
      }
    }

    const identifier = matchAt(identifierPattern, source, index);
    if (identifier) {
      const word = caseInsensitive ? identifier.toLowerCase() : identifier;
      let type: CodeTokenType = 'plain';

      if (keywords.has(word)) type = 'keyword';
      else if (types.has(word)) type = 'type';
      else if (word === 'true' || word === 'false') type = 'boolean';
      else if (constants.has(word)) type = 'constant';
      else if (definition.functions && nextNonSpace(source, index + identifier.length) === '(') {
        type = 'function';
      } else if (definition.functionDeclarations?.includes(previousWord(source, index))) {
        type = 'function';
      } else if (definition.properties && previousNonSpace(source, index) === '.') {
        type = 'property';
      } else if (
        definition.typeNames &&
        (PASCAL_CASE.test(identifier) || DECLARATION_WORDS.has(previousWord(source, index)))
      ) {
        type = 'type';
      } else if (
        definition.blockScopedProperties &&
        braceDepth > 0 &&
        previousNonSpace(source, index) !== '?' &&
        followedByColon(source, index + identifier.length)
      ) {
        type = 'property';
      } else if (definition.selectors && braceDepth === 0) {
        type = 'tag';
      }

      builder.push(type, identifier);
      index += identifier.length;
      continue;
    }

    if (char === '{') braceDepth += 1;
    if (char === '}') braceDepth = Math.max(0, braceDepth - 1);

    if ('(){}[];,.:'.includes(char)) {
      builder.push('punctuation', char);
    } else if ('=+-*/%<>!&|^~?'.includes(char)) {
      builder.push('operator', char);
    } else {
      builder.push('plain', char);
    }
    index += 1;
  }

  return builder.lines;
}

/**
 * Creates a highlighter from a declarative definition.
 *
 * The scanner is intentionally small: it understands comments, strings,
 * numbers, identifiers, variables, at-rules and tags. It is not a parser and is
 * only used by the opt-in catalog or by applications that need a custom
 * language without a full engine.
 */
export function createCodeHighlighter(definition: CodeHighlighterDefinition): CodeHighlighter {
  const base: CodeHighlighter = {
    id: definition.id,
    languages: definition.languages,
    priority: definition.priority,
    tokenize(code: string): CodeLine[] {
      const source = code.replace(/\r\n?/g, '\n');
      if (definition.diff) return tokenizeDiff(source);
      if (definition.markup) return tokenizeMarkup(source);
      return tokenizeGeneric(source, definition);
    },
  };

  if (!definition.interpolatedStrings?.length) return base;

  const routed: CodeHighlighter = createRoutedHighlighter({
    id: definition.id,
    languages: definition.languages,
    priority: definition.priority,
    route: (code) => interpolationRegions(code, definition),
    fallback: base,
    fallbackLanguage: definition.id,
    resolve: (language) => (language === definition.id ? routed : undefined),
  });
  return routed;
}
