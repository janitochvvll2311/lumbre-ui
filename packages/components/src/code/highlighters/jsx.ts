import type { CodeHighlighter } from '../tokens.js';
import type { CodeRegion } from '../regions.js';
import { CodeLineBuilder } from './line-builder.js';
import { javascriptHighlighter, typescriptHighlighter } from './languages.js';

const JSX_PREFIX_WORDS = new Set([
  'await',
  'case',
  'default',
  'do',
  'else',
  'in',
  'of',
  'return',
  'throw',
  'yield',
]);
const NAME = /[A-Za-z_$][\w$:.-]*/y;

interface Tag {
  end: number;
  name: string;
  closing: boolean;
  selfClosing: boolean;
  expressions: CodeRegion[];
}

function previousWord(source: string, index: number): string {
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(source.charAt(cursor))) cursor -= 1;
  if (cursor < 0 || !/[A-Za-z_$]/.test(source.charAt(cursor))) return '';
  let start = cursor;
  while (start >= 0 && /[\w$]/.test(source.charAt(start))) start -= 1;
  return source.slice(start + 1, cursor + 1);
}

function jsxAllowed(source: string, index: number): boolean {
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(source.charAt(cursor))) cursor -= 1;
  if (cursor < 0) return true;

  const previous = source.charAt(cursor);
  if ('([{,;:=!&|?+-*%^~<>'.includes(previous)) return true;
  if (!/[A-Za-z_$]/.test(previous)) return false;
  return JSX_PREFIX_WORDS.has(previousWord(source, cursor + 1));
}

function regexAllowed(source: string, index: number): boolean {
  const word = previousWord(source, index);
  if (word) return JSX_PREFIX_WORDS.has(word);
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(source.charAt(cursor))) cursor -= 1;
  if (cursor < 0) return true;
  return '([{,;:=!&|?+-*%^~'.includes(source.charAt(cursor));
}

function stringEnd(source: string, index: number, quote: string): number {
  let cursor = index + 1;
  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === quote) return cursor + 1;
    if (character === '\n') return cursor;
    cursor += 1;
  }
  return cursor;
}

function templateEnd(source: string, index: number): number {
  let cursor = index + 1;
  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === '`') return cursor + 1;
    cursor += 1;
  }
  return cursor;
}

function regexEnd(source: string, index: number): number {
  let cursor = index + 1;
  let inClass = false;
  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === '\n') return index;
    if (character === '[') inClass = true;
    else if (character === ']') inClass = false;
    else if (character === '/' && !inClass) {
      cursor += 1;
      while (cursor < source.length && /[a-z]/i.test(source.charAt(cursor))) cursor += 1;
      return cursor;
    }
    cursor += 1;
  }
  return index;
}

function expressionEnd(source: string, index: number): number {
  let cursor = index + 1;
  let depth = 1;

  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (character === "'" || character === '"') {
      cursor = stringEnd(source, cursor, character);
      continue;
    }
    if (character === '`') {
      cursor = templateEnd(source, cursor);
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
    if (character === '/' && regexAllowed(source, cursor)) {
      const end = regexEnd(source, cursor);
      if (end > cursor) {
        cursor = end;
        continue;
      }
    }
    if (character === '{') depth += 1;
    else if (character === '}') {
      depth -= 1;
      if (depth === 0) return cursor + 1;
    }
    cursor += 1;
  }

  return source.length;
}

function parseTag(source: string, start: number): Tag | undefined {
  let cursor = start + 1;
  const closing = source.charAt(cursor) === '/';
  if (closing) cursor += 1;

  NAME.lastIndex = cursor;
  const name = NAME.exec(source)?.[0] ?? '';
  cursor += name.length;
  const expressions: CodeRegion[] = [];

  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (character === '"' || character === "'") {
      cursor = stringEnd(source, cursor, character);
      continue;
    }
    if (character === '{') {
      const end = expressionEnd(source, cursor);
      expressions.push({ language: '', start: cursor, end });
      cursor = end;
      continue;
    }
    if (character === '>' && source.charAt(cursor - 1) === '/') {
      return { end: cursor + 1, name, closing, selfClosing: true, expressions };
    }
    if (character === '>') {
      return { end: cursor + 1, name, closing, selfClosing: false, expressions };
    }
    cursor += 1;
  }

  return undefined;
}

function scanElement(
  source: string,
  start: number,
): { end: number; expressions: CodeRegion[] } | undefined {
  const open = parseTag(source, start);
  if (!open || open.closing) return undefined;
  if (open.selfClosing) return { end: open.end, expressions: open.expressions };

  const expressions = [...open.expressions];
  let cursor = open.end;

  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (character === '{') {
      const end = expressionEnd(source, cursor);
      expressions.push({ language: '', start: cursor, end });
      cursor = end;
      continue;
    }
    if (character === '<') {
      const tag = parseTag(source, cursor);
      if (!tag) {
        cursor += 1;
        continue;
      }
      if (tag.closing) {
        return { end: tag.end, expressions: [...expressions, ...tag.expressions] };
      }
      const nested = scanElement(source, cursor);
      if (!nested) {
        cursor = tag.end;
        continue;
      }
      expressions.push(...nested.expressions);
      cursor = nested.end;
      continue;
    }
    cursor += 1;
  }

  return { end: source.length, expressions };
}

export function jsxRegions(source: string, language: string): CodeRegion[] {
  const regions: CodeRegion[] = [];
  let index = 0;

  while (index < source.length) {
    const character = source.charAt(index);

    if (character === '/' && source.charAt(index + 1) === '/') {
      const end = source.indexOf('\n', index);
      index = end === -1 ? source.length : end;
      continue;
    }
    if (character === '/' && source.charAt(index + 1) === '*') {
      const end = source.indexOf('*/', index + 2);
      index = end === -1 ? source.length : end + 2;
      continue;
    }
    if (character === "'" || character === '"') {
      index = stringEnd(source, index, character);
      continue;
    }
    if (character === '`') {
      index = templateEnd(source, index);
      continue;
    }
    if (character === '/' && regexAllowed(source, index)) {
      const end = regexEnd(source, index);
      if (end > index) {
        index = end;
        continue;
      }
    }
    if (character === '<' && jsxAllowed(source, index)) {
      const element = scanElement(source, index);
      if (element) {
        const expressions = element.expressions
          .filter((region) => region.end > region.start)
          .sort((a, b) => a.start - b.start || a.end - b.end);
        let cursor = index;
        for (const expression of expressions) {
          if (expression.start > cursor) {
            regions.push({ language: 'html', start: cursor, end: expression.start });
          }
          regions.push({ language, start: expression.start, end: expression.end });
          cursor = expression.end;
        }
        if (cursor < element.end) {
          regions.push({ language: 'html', start: cursor, end: element.end });
        }
        index = element.end;
        continue;
      }
    }
    index += 1;
  }

  return regions;
}

interface TokenizedTag {
  end: number;
  name: string;
  closing: boolean;
  selfClosing: boolean;
}

function appendExpression(
  source: string,
  start: number,
  end: number,
  builder: CodeLineBuilder,
  fallback: CodeHighlighter,
  language: string,
  depth: number,
): void {
  builder.push('punctuation', '{');
  builder.append(tokenizeJsx(source.slice(start + 1, end - 1), fallback, language, depth + 1));
  builder.push('punctuation', '}');
}

function tokenizeTag(
  source: string,
  start: number,
  builder: CodeLineBuilder,
  fallback: CodeHighlighter,
  language: string,
  depth: number,
): TokenizedTag | undefined {
  let cursor = start + 1;
  builder.push('punctuation', '<');
  const closing = source.charAt(cursor) === '/';
  if (closing) {
    builder.push('punctuation', '/');
    cursor += 1;
  }

  NAME.lastIndex = cursor;
  const name = NAME.exec(source)?.[0] ?? '';
  if (name) {
    builder.push('tag', name);
    cursor += name.length;
  }

  while (cursor < source.length) {
    const character = source.charAt(cursor);

    if (/\s/.test(character)) {
      const startSpace = cursor;
      while (cursor < source.length && /\s/.test(source.charAt(cursor))) cursor += 1;
      builder.pushMultiline('plain', source.slice(startSpace, cursor));
      continue;
    }

    if (character === '"' || character === "'") {
      const end = stringEnd(source, cursor, character);
      builder.pushMultiline('string', source.slice(cursor, end));
      cursor = end;
      continue;
    }

    if (character === '{') {
      const end = expressionEnd(source, cursor);
      appendExpression(source, cursor, end, builder, fallback, language, depth);
      cursor = end;
      continue;
    }

    if (character === '/' && source.charAt(cursor + 1) === '>') {
      builder.push('punctuation', '/>');
      return { end: cursor + 2, name, closing, selfClosing: true };
    }

    if (character === '>') {
      builder.push('punctuation', '>');
      return { end: cursor + 1, name, closing, selfClosing: false };
    }

    if (character === '=') {
      builder.push('operator', '=');
      cursor += 1;
      continue;
    }

    NAME.lastIndex = cursor;
    const attribute = NAME.exec(source)?.[0] ?? '';
    if (attribute) {
      builder.push('attribute', attribute);
      cursor += attribute.length;
      continue;
    }

    builder.push('punctuation', character);
    cursor += 1;
  }

  return undefined;
}

function tokenizeChildren(
  source: string,
  start: number,
  builder: CodeLineBuilder,
  fallback: CodeHighlighter,
  language: string,
  depth: number,
): number {
  let cursor = start;

  while (cursor < source.length) {
    const character = source.charAt(cursor);

    if (character === '{') {
      const end = expressionEnd(source, cursor);
      appendExpression(source, cursor, end, builder, fallback, language, depth);
      cursor = end;
      continue;
    }

    if (character === '<') {
      const tag = tokenizeTag(source, cursor, builder, fallback, language, depth);
      if (!tag) {
        builder.push('plain', '<');
        cursor += 1;
        continue;
      }
      if (tag.closing) return tag.end;
      cursor = tag.selfClosing
        ? tag.end
        : tokenizeChildren(source, tag.end, builder, fallback, language, depth);
      continue;
    }

    let end = cursor;
    while (end < source.length && source.charAt(end) !== '<' && source.charAt(end) !== '{') {
      end += 1;
    }
    builder.pushMultiline('plain', source.slice(cursor, end));
    cursor = end;
  }

  return cursor;
}

function tokenizeElement(
  source: string,
  start: number,
  builder: CodeLineBuilder,
  fallback: CodeHighlighter,
  language: string,
  depth: number,
): number | undefined {
  const tag = tokenizeTag(source, start, builder, fallback, language, depth);
  if (!tag || tag.closing) return undefined;
  if (tag.selfClosing) return tag.end;
  return tokenizeChildren(source, tag.end, builder, fallback, language, depth);
}

function tokenizeJsx(
  source: string,
  fallback: CodeHighlighter,
  language: string,
  depth: number,
): ReturnType<CodeHighlighter['tokenize']> {
  if (depth > 8) return fallback.tokenize(source, language);

  const builder = new CodeLineBuilder();
  let segment = 0;
  let index = 0;

  while (index < source.length) {
    const character = source.charAt(index);

    if (character === '/' && source.charAt(index + 1) === '/') {
      const end = source.indexOf('\n', index);
      index = end === -1 ? source.length : end;
      continue;
    }
    if (character === '/' && source.charAt(index + 1) === '*') {
      const end = source.indexOf('*/', index + 2);
      index = end === -1 ? source.length : end + 2;
      continue;
    }
    if (character === "'" || character === '"') {
      index = stringEnd(source, index, character);
      continue;
    }
    if (character === '`') {
      index = templateEnd(source, index);
      continue;
    }
    if (character === '/' && regexAllowed(source, index)) {
      const end = regexEnd(source, index);
      if (end > index) {
        index = end;
        continue;
      }
    }
    if (character === '<' && jsxAllowed(source, index)) {
      const element = scanElement(source, index);
      if (element) {
        if (index > segment) {
          builder.append(fallback.tokenize(source.slice(segment, index), language));
        }
        const end = tokenizeElement(source, index, builder, fallback, language, depth);
        if (end !== undefined) {
          segment = end;
          index = end;
          continue;
        }
      }
    }
    index += 1;
  }

  if (segment < source.length) {
    builder.append(fallback.tokenize(source.slice(segment), language));
  }
  return builder.lines;
}

/**
 * Creates a JSX or TSX highlighter.
 *
 * The scanner highlights tags and attributes, delegates `{...}` expressions to
 * the same dialect (so nested JSX works), and uses JavaScript or TypeScript for
 * the surrounding code.
 */
export function createJsxHighlighter(
  id: 'jsx' | 'tsx',
  fallback: CodeHighlighter,
): CodeHighlighter {
  const language = id;
  return {
    id,
    languages: [id],
    tokenize(code: string) {
      const source = code.replace(/\r\n?/g, '\n');
      return tokenizeJsx(source, fallback, language, 0);
    },
  };
}

/** JSX highlighter. */
export const jsxHighlighter = createJsxHighlighter('jsx', javascriptHighlighter);
/** TSX highlighter. */
export const tsxHighlighter = createJsxHighlighter('tsx', typescriptHighlighter);
