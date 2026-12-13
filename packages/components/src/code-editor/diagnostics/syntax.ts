import { msg } from '@lumbre-ui/core/i18n';
import type { CodeDiagnostic, CodeDiagnosticProvider } from '../diagnostic.js';
import {
  getLanguageProfile,
  getLanguageProfileIds,
  matchCodeBlockComment,
  matchCodeLineComment,
  matchCodeString,
  type CodeLanguageProfile,
} from '../language-profile.js';

const BRACKETS: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
const CLOSING_BRACKETS = new Set<string>(Object.values(BRACKETS));
const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);
const OPTIONAL_END_ELEMENTS = new Set([
  'p',
  'li',
  'dt',
  'dd',
  'tr',
  'td',
  'th',
  'option',
  'optgroup',
  'thead',
  'tbody',
  'tfoot',
  'colgroup',
  'caption',
  'rt',
  'rp',
]);
const RAW_TEXT_ELEMENTS = new Set(['script', 'style']);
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
const MARKUP_NAME = /[A-Za-z][\w:.-]*/y;
const LONG_BRACKET_OPEN = /^\[(=*)\[/;
const RUST_CHAR = /^'(?:\\u\{[0-9A-Fa-f_]+\}|\\x[0-9A-Fa-f]{2}|\\.|[^'\\\n])'/;
const RUST_RAW = /^(?:b?r)(#*)"/;
const CPP_RAW = /^(?:u8|u|U|L)?R"([^()\\\s]{0,16})\(/;
const SWIFT_RAW = /^(#+)"/;
const CSHARP_VERBATIM = /^(?:\$@|@\$|@)"/;
const CSHARP_RAW = /^\$?"""/;
const SHELL_HEREDOC = /^<<(-?)[ \t]*(?:'([^']+)'|"([^"]+)"|([A-Za-z_][\w-]*))/;
const PHP_HEREDOC = /^<<<[ \t]*(?:'([^']+)'|"([^"]+)"|([A-Za-z_]\w*))/;
const RUBY_HEREDOC = /^<<([~-]?)(?:'([^']+)'|"([^"]+)"|([A-Z_][\w]*))/;
const PERCENT_LITERAL = /^%([qQwWiIrx]?)([([{<])/;
const DOLLAR_STRING = /^\$([A-Za-z_]\w*)?\$/;
const CSS_URL = /^url\(/i;
const PERCENT_PAIRS: Record<string, string> = {
  '(': ')',
  '[': ']',
  '{': '}',
  '<': '>',
};

interface OpenTag {
  name: string;
  index: number;
}

interface Range {
  start: number;
  end: number;
}

function unclosed(character: string, index: number, end: number): CodeDiagnostic {
  return {
    message: `${msg('Unclosed delimiter', { id: 'codeEditor.syntax.unclosed' })} “${character}”`,
    severity: 'error',
    start: index,
    end,
  };
}

function unexpectedClosing(character: string, index: number): CodeDiagnostic {
  return {
    message: `${msg('Unexpected closing delimiter', {
      id: 'codeEditor.syntax.unexpectedClosing',
    })} “${character}”`,
    severity: 'error',
    start: index,
    end: index + 1,
  };
}

function isLineStart(code: string, index: number): boolean {
  let cursor = index - 1;
  while (cursor >= 0 && code.charAt(cursor) !== '\n') {
    if (!/\s/.test(code.charAt(cursor))) return false;
    cursor -= 1;
  }
  return true;
}

function preprocessorEnd(code: string, index: number): number {
  let cursor = index;
  while (cursor < code.length) {
    const lineEnd = code.indexOf('\n', cursor);
    const end = lineEnd === -1 ? code.length : lineEnd;
    let backslashes = 0;
    for (
      let position = end - 1;
      position >= cursor && code.charAt(position) === '\\';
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

function longBracketEnd(code: string, index: number): number | undefined {
  const match = LONG_BRACKET_OPEN.exec(code.slice(index));
  if (!match) return undefined;
  const close = `]${match[1] ?? ''}]`;
  const end = code.indexOf(close, index + match[0].length);
  return end === -1 ? code.length : end + close.length;
}

function rustRawEnd(code: string, index: number): number | undefined {
  const match = RUST_RAW.exec(code.slice(index));
  if (!match) return undefined;
  const close = `"${match[1] ?? ''}`;
  const end = code.indexOf(close, index + match[0].length);
  return end === -1 ? code.length : end + close.length;
}

function cppRawEnd(code: string, index: number): number | undefined {
  const match = CPP_RAW.exec(code.slice(index));
  if (!match) return undefined;
  const close = `)${match[1] ?? ''}"`;
  const end = code.indexOf(close, index + match[0].length);
  return end === -1 ? code.length : end + close.length;
}

function swiftRawEnd(code: string, index: number): number | undefined {
  const match = SWIFT_RAW.exec(code.slice(index));
  if (!match) return undefined;
  const hashes = match[1] ?? '';
  const multiline = code.startsWith('"""', index + hashes.length);
  const close = multiline ? `"""${hashes}` : `"${hashes}`;
  const start = index + hashes.length + (multiline ? 3 : 1);
  const end = code.indexOf(close, start);
  return end === -1 ? code.length : end + close.length;
}

function csharpRawEnd(code: string, index: number): number | undefined {
  const verbatim = CSHARP_VERBATIM.exec(code.slice(index));
  if (verbatim) {
    let cursor = index + verbatim[0].length;
    while (cursor < code.length) {
      if (code.charAt(cursor) === '"') {
        if (code.charAt(cursor + 1) === '"') {
          cursor += 2;
          continue;
        }
        return cursor + 1;
      }
      cursor += 1;
    }
    return code.length;
  }

  const raw = CSHARP_RAW.exec(code.slice(index));
  if (!raw) return undefined;
  const end = code.indexOf('"""', index + raw[0].length);
  return end === -1 ? code.length : end + 3;
}

function rawStringEnd(
  code: string,
  index: number,
  kind: CodeLanguageProfile['rawStrings'],
): number | undefined {
  if (kind === 'rust') return rustRawEnd(code, index);
  if (kind === 'cpp') return cppRawEnd(code, index);
  if (kind === 'swift') return swiftRawEnd(code, index);
  if (kind === 'csharp') return csharpRawEnd(code, index);
  return undefined;
}

function heredocEnd(
  code: string,
  index: number,
  kind: CodeLanguageProfile['heredocs'],
): number | undefined {
  const source = code.slice(index);
  let match: RegExpExecArray | null = null;
  let delimiter = '';
  let tabs = false;

  if (kind === 'shell') {
    match = SHELL_HEREDOC.exec(source);
    if (!match) return undefined;
    delimiter = match[2] ?? match[3] ?? match[4] ?? '';
    tabs = match[1] === '-';
  } else if (kind === 'php') {
    match = PHP_HEREDOC.exec(source);
    if (!match) return undefined;
    delimiter = match[1] ?? match[2] ?? match[3] ?? '';
  } else if (kind === 'ruby') {
    match = RUBY_HEREDOC.exec(source);
    if (!match) return undefined;
    delimiter = match[2] ?? match[3] ?? match[4] ?? '';
    tabs = match[1] === '~';
  }

  if (!match || !delimiter) return undefined;

  let cursor = index + match[0].length;
  while (cursor < code.length) {
    const lineEnd = code.indexOf('\n', cursor);
    const end = lineEnd === -1 ? code.length : lineEnd;
    let line = code.slice(cursor, end).trimEnd();
    if (tabs) line = line.replace(/^\t+/, '');
    if (line === delimiter) return lineEnd === -1 ? code.length : lineEnd + 1;
    if (lineEnd === -1) break;
    cursor = lineEnd + 1;
  }

  return code.length;
}

function percentLiteralEnd(code: string, index: number): number | undefined {
  const match = PERCENT_LITERAL.exec(code.slice(index));
  if (!match) return undefined;
  const open = match[2] ?? '';
  const close = PERCENT_PAIRS[open];
  if (!close) return undefined;

  let cursor = index + match[0].length;
  let depth = 1;

  while (cursor < code.length) {
    const character = code.charAt(cursor);
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === open) {
      depth += 1;
      cursor += 1;
      continue;
    }
    if (character === close) {
      depth -= 1;
      cursor += 1;
      if (depth === 0) return cursor;
      continue;
    }
    cursor += 1;
  }

  return code.length;
}

function embeddedCommentEnd(code: string, index: number): number | undefined {
  if (!isLineStart(code, index) || !code.startsWith('=begin', index)) return undefined;
  const next = code.charAt(index + 6);
  if (next && !/\s/.test(next)) return undefined;
  const end = code.indexOf('\n=end', index + 6);
  if (end === -1) return code.length;
  const lineEnd = code.indexOf('\n', end + 1);
  return lineEnd === -1 ? code.length : lineEnd + 1;
}

function dollarStringEnd(code: string, index: number): number | undefined {
  const match = DOLLAR_STRING.exec(code.slice(index));
  if (!match) return undefined;
  const tag = match[0];
  const end = code.indexOf(tag, index + tag.length);
  return end === -1 ? code.length : end + tag.length;
}

function regexEnd(code: string, index: number): number | undefined {
  let cursor = index + 1;
  let inClass = false;

  while (cursor < code.length) {
    const character = code.charAt(cursor);
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === '\n') return undefined;
    if (character === '[') inClass = true;
    else if (character === ']') inClass = false;
    else if (character === '/' && !inClass) return cursor + 1;
    cursor += 1;
  }

  return undefined;
}

function regexAllowed(code: string, index: number): boolean {
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(code.charAt(cursor))) cursor -= 1;
  if (cursor < 0) return true;

  const previous = code.charAt(cursor);
  if ('([{,;:=!&|?+-*%^~<>'.includes(previous)) return true;
  if (!/[A-Za-z_$]/.test(previous)) return false;

  let start = cursor;
  while (start >= 0 && /[\w$]/.test(code.charAt(start))) start -= 1;
  return REGEX_PREFIX_WORDS.has(code.slice(start + 1, cursor + 1));
}

function cssUrlEnd(code: string, index: number): number | undefined {
  if (!CSS_URL.test(code.slice(index))) return undefined;

  let cursor = index + 4;
  let depth = 1;
  let quote = '';

  while (cursor < code.length) {
    const character = code.charAt(cursor);
    if (quote) {
      if (character === '\\') {
        cursor += 2;
        continue;
      }
      if (character === quote) quote = '';
      cursor += 1;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      cursor += 1;
      continue;
    }
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === '(') {
      depth += 1;
      cursor += 1;
      continue;
    }
    if (character === ')') {
      depth -= 1;
      cursor += 1;
      if (depth === 0) return cursor;
      continue;
    }
    cursor += 1;
  }

  return undefined;
}

function rustCharEnd(code: string, index: number): number | undefined {
  if (code.charAt(index) !== "'") return undefined;
  const match = RUST_CHAR.exec(code.slice(index));
  return match ? index + match[0].length : undefined;
}

function blockCommentEnd(
  code: string,
  index: number,
  open: string,
  close: string,
  nested: boolean,
): number | undefined {
  let cursor = index + open.length;
  let depth = 1;

  while (cursor < code.length) {
    if (nested && code.startsWith(open, cursor)) {
      depth += 1;
      cursor += open.length;
      continue;
    }
    if (code.startsWith(close, cursor)) {
      depth -= 1;
      cursor += close.length;
      if (depth === 0) return cursor;
      continue;
    }
    cursor += 1;
  }

  return undefined;
}

function isSpace(character: string | undefined): boolean {
  return character === ' ' || character === '\t' || character === '\r' || character === '\n';
}

function stripYamlComment(line: string): string {
  let quote = '';
  for (let index = 0; index < line.length; index += 1) {
    const character = line.charAt(index);
    if (quote) {
      if (character === '\\' && quote === '"') {
        index += 1;
        continue;
      }
      if (character === quote) quote = '';
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }
    if (character === '#' && (index === 0 || isSpace(line.charAt(index - 1)))) {
      return line.slice(0, index);
    }
  }
  return line;
}

function isYamlBlockScalarHeader(line: string): boolean {
  let cursor = line.length - 1;
  while (cursor >= 0 && isSpace(line.charAt(cursor))) cursor -= 1;
  if (cursor < 0) return false;

  if (cursor >= 0 && (line.charAt(cursor) === '+' || line.charAt(cursor) === '-')) cursor -= 1;
  if (cursor >= 0 && /\d/.test(line.charAt(cursor))) cursor -= 1;
  if (cursor >= 0 && (line.charAt(cursor) === '+' || line.charAt(cursor) === '-')) cursor -= 1;
  if (cursor < 0) return false;

  const indicator = line.charAt(cursor);
  if (indicator !== '|' && indicator !== '>') return false;

  cursor -= 1;
  while (cursor >= 0 && isSpace(line.charAt(cursor))) cursor -= 1;
  if (cursor < 0) return false;

  const separator = line.charAt(cursor);
  return separator === ':' || separator === '-';
}

function yamlBlockScalarRanges(code: string): Range[] {
  const ranges: Range[] = [];
  let offset = 0;
  let activeIndent = -1;

  for (const line of code.split('\n')) {
    const lineEnd = offset + line.length;
    const indent = /^ */.exec(line)?.[0].length ?? 0;

    if (activeIndent >= 0) {
      if (line.trim() === '' || indent > activeIndent) {
        ranges.push({ start: offset, end: lineEnd });
        offset = lineEnd + 1;
        continue;
      }
      activeIndent = -1;
    }

    const header = stripYamlComment(line).trimEnd();
    if (isYamlBlockScalarHeader(header)) activeIndent = indent;
    offset = lineEnd + 1;
  }

  return ranges;
}

function lexicalDiagnostics(code: string, profile: CodeLanguageProfile): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  const stack: Array<{ character: string; index: number }> = [];
  const lineComments = profile.lineComments ?? [];
  const blockComments = profile.blockComments ?? [];
  const strings = profile.strings ?? [];
  const checkBrackets = profile.brackets !== false;
  const masks = profile.blockScalars === 'yaml' ? yamlBlockScalarRanges(code) : [];
  let maskIndex = 0;
  let index = 0;
  let fatal = false;

  while (index < code.length) {
    while (maskIndex < masks.length && index >= masks[maskIndex]!.end) maskIndex += 1;
    const mask = masks[maskIndex];
    if (mask && index >= mask.start) {
      index = mask.end;
      continue;
    }

    if (profile.longBrackets && code.startsWith('--', index)) {
      const end = longBracketEnd(code, index + 2);
      if (end !== undefined) {
        index = end;
        continue;
      }
    }

    if (profile.preprocessor && code.charAt(index) === '#' && isLineStart(code, index)) {
      index = preprocessorEnd(code, index);
      continue;
    }

    if (profile.embeddedComments) {
      const end = embeddedCommentEnd(code, index);
      if (end !== undefined) {
        index = end;
        continue;
      }
    }

    if (profile.heredocs) {
      const end = heredocEnd(code, index, profile.heredocs);
      if (end !== undefined) {
        index = end;
        continue;
      }
    }

    if (profile.rawStrings) {
      const end = rawStringEnd(code, index, profile.rawStrings);
      if (end !== undefined) {
        index = end;
        continue;
      }
    }

    if (profile.longBrackets && code.charAt(index) === '[') {
      const end = longBracketEnd(code, index);
      if (end !== undefined) {
        index = end;
        continue;
      }
    }

    if (profile.percentLiterals && code.charAt(index) === '%') {
      const end = percentLiteralEnd(code, index);
      if (end !== undefined) {
        index = end;
        continue;
      }
    }

    if (profile.dollarStrings && code.charAt(index) === '$') {
      const end = dollarStringEnd(code, index);
      if (end !== undefined) {
        index = end;
        continue;
      }
    }

    const lineComment = matchCodeLineComment(
      code,
      index,
      lineComments,
      profile.lineCommentBoundary ?? false,
    );
    if (lineComment) {
      const end = code.indexOf('\n', index);
      index = end === -1 ? code.length : end;
      continue;
    }

    const blockComment = matchCodeBlockComment(code, index, blockComments);
    if (blockComment) {
      const end = blockCommentEnd(
        code,
        index,
        blockComment.open,
        blockComment.close,
        profile.nestedBlockComments ?? false,
      );
      if (end === undefined) {
        diagnostics.push({
          message: msg('Unterminated comment', { id: 'codeEditor.syntax.unterminatedComment' }),
          severity: 'error',
          start: index,
          end: code.length,
        });
        fatal = true;
        break;
      }
      index = end;
      continue;
    }

    if (
      profile.regex &&
      code.charAt(index) === '/' &&
      code.charAt(index + 1) !== '/' &&
      code.charAt(index + 1) !== '*' &&
      regexAllowed(code, index)
    ) {
      const end = regexEnd(code, index);
      if (end !== undefined) {
        index = end;
        continue;
      }
    }

    const urlEnd = profile.cssUrl ? cssUrlEnd(code, index) : undefined;
    if (urlEnd !== undefined) {
      index = urlEnd;
      continue;
    }

    if (profile.charLiterals) {
      const end = rustCharEnd(code, index);
      if (end !== undefined) {
        index = end;
        continue;
      }
    }

    const rule = matchCodeString(code, index, strings);
    if (rule) {
      let cursor = index + rule.open.length;
      let closed = false;

      while (cursor < code.length) {
        if (rule.escape && code.charAt(cursor) === '\\') {
          cursor += 2;
          continue;
        }
        if (rule.doubled && code.startsWith(rule.close, cursor)) {
          if (code.startsWith(rule.close, cursor + rule.close.length)) {
            cursor += rule.close.length * 2;
            continue;
          }
        }
        if (code.startsWith(rule.close, cursor)) {
          cursor += rule.close.length;
          closed = true;
          break;
        }
        if (!rule.multiline && code.charAt(cursor) === '\n') break;
        cursor += 1;
      }

      if (!closed) {
        diagnostics.push({
          message: msg('Unterminated string', { id: 'codeEditor.syntax.unterminatedString' }),
          severity: 'error',
          start: index,
          end: Math.max(index + rule.open.length, Math.min(cursor, code.length)),
        });
        fatal = true;
        break;
      }

      index = cursor;
      continue;
    }

    const character = code.charAt(index);
    if (checkBrackets && BRACKETS[character]) {
      stack.push({ character, index });
      index += 1;
      continue;
    }

    if (checkBrackets && CLOSING_BRACKETS.has(character)) {
      const top = stack[stack.length - 1];
      if (top && BRACKETS[top.character] === character) {
        stack.pop();
      } else {
        diagnostics.push(unexpectedClosing(character, index));
      }
      index += 1;
      continue;
    }

    index += 1;
  }

  if (!fatal) {
    for (const entry of stack) {
      diagnostics.push(unclosed(entry.character, entry.index, entry.index + 1));
    }
  }

  return diagnostics;
}

function tagNameAt(code: string, index: number): string {
  MARKUP_NAME.lastIndex = index;
  return MARKUP_NAME.exec(code)?.[0] ?? '';
}

function tagEnd(code: string, index: number): { end: number; quote?: number; terminated: boolean } {
  let cursor = index;
  let quote: string | undefined;
  let quoteStart = -1;

  while (cursor < code.length) {
    const character = code.charAt(cursor);
    if (quote) {
      if (character === quote) {
        quote = undefined;
        quoteStart = -1;
      }
    } else if (character === '"' || character === "'") {
      quote = character;
      quoteStart = cursor;
    } else if (character === '>') {
      return { end: cursor + 1, terminated: true };
    }
    cursor += 1;
  }

  return {
    end: code.length,
    quote: quoteStart >= 0 ? quoteStart : undefined,
    terminated: false,
  };
}

function markupDiagnostics(code: string): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  const stack: OpenTag[] = [];
  let index = 0;

  while (index < code.length) {
    if (code.startsWith('<!--', index)) {
      const end = code.indexOf('-->', index + 4);
      if (end === -1) {
        diagnostics.push({
          message: msg('Unterminated comment', { id: 'codeEditor.syntax.unterminatedComment' }),
          severity: 'error',
          start: index,
          end: code.length,
        });
        break;
      }
      index = end + 3;
      continue;
    }

    if (code.startsWith('<![CDATA[', index)) {
      const end = code.indexOf(']]>', index + 9);
      index = end === -1 ? code.length : end + 3;
      continue;
    }

    if (code.startsWith('<!', index) || code.startsWith('<?', index)) {
      const end = code.indexOf('>', index + 2);
      index = end === -1 ? code.length : end + 1;
      continue;
    }

    const startsTag = code.charAt(index) === '<' && /[A-Za-z/]/.test(code.charAt(index + 1) || '');
    if (!startsTag) {
      const next = code.indexOf('<', index + 1);
      index = next === -1 ? code.length : next;
      continue;
    }

    const closing = code.charAt(index + 1) === '/';
    const nameStart = index + (closing ? 2 : 1);
    const name = tagNameAt(code, nameStart);
    if (!name) {
      index += 1;
      continue;
    }

    const { end: afterTag, quote, terminated } = tagEnd(code, nameStart + name.length);
    if (quote !== undefined) {
      diagnostics.push({
        message: msg('Unterminated attribute value', {
          id: 'codeEditor.syntax.unterminatedAttribute',
        }),
        severity: 'error',
        start: quote,
        end: code.length,
      });
      break;
    }
    if (!terminated) {
      diagnostics.push({
        message: `${msg('Unterminated tag', { id: 'codeEditor.syntax.unterminatedTag' })} <${name}>`,
        severity: 'error',
        start: index,
        end: code.length,
      });
      break;
    }

    const selfClosing = code.charAt(afterTag - 2) === '/';
    const lower = name.toLowerCase();

    if (closing) {
      const position = stack.map((entry) => entry.name).lastIndexOf(lower);
      if (position === -1) {
        diagnostics.push({
          message: `${msg('Unexpected closing tag', {
            id: 'codeEditor.syntax.unexpectedTag',
          })} </${name}>`,
          severity: 'error',
          start: index,
          end: afterTag,
        });
      } else {
        const above = stack.slice(position + 1);
        if (above.some((entry) => !OPTIONAL_END_ELEMENTS.has(entry.name))) {
          diagnostics.push({
            message: `${msg('Mismatched closing tag', {
              id: 'codeEditor.syntax.mismatchedTag',
            })} </${name}>`,
            severity: 'error',
            start: index,
            end: afterTag,
          });
        }
        stack.length = position;
      }
      index = afterTag;
      continue;
    }

    if (!selfClosing && !VOID_ELEMENTS.has(lower)) {
      while (
        stack.length > 0 &&
        stack[stack.length - 1]!.name === lower &&
        OPTIONAL_END_ELEMENTS.has(lower)
      ) {
        stack.pop();
      }
      stack.push({ name: lower, index });
    }

    index = afterTag;

    if (!selfClosing && RAW_TEXT_ELEMENTS.has(lower)) {
      const closeIndex = code.toLowerCase().indexOf(`</${lower}`, index);
      if (closeIndex === -1) {
        diagnostics.push({
          message: `${msg('Unclosed tag', { id: 'codeEditor.syntax.unclosedTag' })} <${name}>`,
          severity: 'error',
          start: stack[stack.length - 1]?.index ?? index,
          end: index,
        });
        break;
      }
      index = closeIndex;
    }
  }

  for (const entry of stack) {
    if (OPTIONAL_END_ELEMENTS.has(entry.name)) continue;
    diagnostics.push({
      message: `${msg('Unclosed tag', { id: 'codeEditor.syntax.unclosedTag' })} <${entry.name}>`,
      severity: 'error',
      start: entry.index,
      end: Math.min(entry.index + entry.name.length + 1, code.length),
    });
  }

  return diagnostics;
}

function fenceDiagnostics(code: string): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  let open: { character: string; length: number; index: number } | undefined;
  let offset = 0;

  for (const line of code.split('\n')) {
    const match = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (match?.[1]) {
      const marker = match[1];
      const character = marker.charAt(0);
      if (!open) {
        open = { character, length: marker.length, index: offset + (match.index ?? 0) };
      } else if (character === open.character && marker.length >= open.length) {
        open = undefined;
      }
    }
    offset += line.length + 1;
  }

  if (open) {
    diagnostics.push({
      message: msg('Unclosed code fence', { id: 'codeEditor.syntax.unclosedFence' }),
      severity: 'error',
      start: open.index,
      end: Math.min(open.index + open.length, code.length),
    });
  }

  return diagnostics;
}

function diffDiagnostics(code: string): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  let offset = 0;

  for (const line of code.split('\n')) {
    if (line.startsWith('@@') && !/^@@ -\d+(?:,\d+)? \+\d+(?:,\d+)? @@/.test(line)) {
      diagnostics.push({
        message: msg('Invalid diff hunk', { id: 'codeEditor.syntax.invalidHunk' }),
        severity: 'error',
        start: offset,
        end: offset + line.length,
      });
    }
    offset += line.length + 1;
  }

  return diagnostics;
}

/** Returns structural syntax diagnostics for a canonical language id. */
export function syntaxDiagnostics(code: string, language: string): CodeDiagnostic[] {
  const profile = getLanguageProfile(language);
  if (!profile || language === 'plaintext') return [];
  if (profile.markup) return markupDiagnostics(code);
  if (profile.fences) return fenceDiagnostics(code);
  if (profile.diff) return diffDiagnostics(code);
  return lexicalDiagnostics(code, profile);
}

/**
 * Creates a diagnostic provider for the built-in structural checks.
 *
 * Pass `language` to pin the provider to one language; otherwise it uses the
 * canonical language from the editor context.
 */
export function createSyntaxDiagnostics(language?: string): CodeDiagnosticProvider {
  return (context) => syntaxDiagnostics(context.value, language ?? context.language);
}

/** Canonical ids covered by the structural diagnostics catalog. */
export function getSyntaxDiagnosticLanguages(): string[] {
  return getLanguageProfileIds().filter((language) => language !== 'plaintext');
}
