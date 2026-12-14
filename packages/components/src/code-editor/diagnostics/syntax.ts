import { msg } from '@lumbre-ui/core/i18n';
import { INTERPOLATED_STRINGS, interpolationRegions } from '../../code/interpolation.js';
import { resolveCodeLanguage } from '../../code/language.js';
import type { CodeDiagnostic, CodeDiagnosticProvider } from '../../code/diagnostic.js';
import {
  getLanguageProfile,
  getLanguageProfileIds,
  matchCodeBlockComment,
  matchCodeLineComment,
  matchCodeString,
  type CodeLanguageProfile,
  type CodeStringRule,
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
const JSX_NAME = /[A-Za-z_$][\w$:.-]*/y;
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

interface ScanResult {
  end: number;
  closed: boolean;
}

const DIAGNOSTIC_LIMIT = 200;
const MAX_EMBEDDED_DEPTH = 3;

function at(message: string, index: number, end: number): CodeDiagnostic {
  return { message, severity: 'error', start: index, end };
}

function shiftDiagnostics(
  diagnostics: readonly CodeDiagnostic[],
  offset: number,
): CodeDiagnostic[] {
  return diagnostics.map((diagnostic) => ({
    ...diagnostic,
    start: diagnostic.start + offset,
    end: diagnostic.end + offset,
  }));
}

function finalizeDiagnostics(
  diagnostics: readonly CodeDiagnostic[],
  length: number,
): CodeDiagnostic[] {
  const seen = new Set<string>();
  const result: CodeDiagnostic[] = [];

  for (const diagnostic of diagnostics) {
    if (!Number.isFinite(diagnostic.start) || !Number.isFinite(diagnostic.end)) continue;
    const start = Math.max(0, Math.min(Math.floor(diagnostic.start), length));
    const end = Math.max(start, Math.min(Math.floor(diagnostic.end), length));
    if (end <= start) continue;
    const key = `${diagnostic.severity ?? 'error'}\u0000${start}\u0000${end}\u0000${diagnostic.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ ...diagnostic, start, end });
    if (result.length >= DIAGNOSTIC_LIMIT) break;
  }

  result.sort((a, b) => a.start - b.start || a.end - b.end);
  return result;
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

function closedScan(code: string, start: number, close: string): ScanResult {
  const end = code.indexOf(close, start);
  return end === -1
    ? { end: code.length, closed: false }
    : { end: end + close.length, closed: true };
}

function longBracketScan(code: string, index: number): ScanResult | undefined {
  const match = LONG_BRACKET_OPEN.exec(code.slice(index));
  if (!match) return undefined;
  const close = `]${match[1] ?? ''}]`;
  return closedScan(code, index + match[0].length, close);
}

function rustRawScan(code: string, index: number): ScanResult | undefined {
  const match = RUST_RAW.exec(code.slice(index));
  if (!match) return undefined;
  const close = `"${match[1] ?? ''}`;
  return closedScan(code, index + match[0].length, close);
}

function cppRawScan(code: string, index: number): ScanResult | undefined {
  const match = CPP_RAW.exec(code.slice(index));
  if (!match) return undefined;
  const close = `)${match[1] ?? ''}"`;
  return closedScan(code, index + match[0].length, close);
}

function swiftRawScan(code: string, index: number): ScanResult | undefined {
  const match = SWIFT_RAW.exec(code.slice(index));
  if (!match) return undefined;
  const hashes = match[1] ?? '';
  const multiline = code.startsWith('"""', index + hashes.length);
  const close = multiline ? `"""${hashes}` : `"${hashes}`;
  const start = index + hashes.length + (multiline ? 3 : 1);
  return closedScan(code, start, close);
}

function csharpRawScan(code: string, index: number): ScanResult | undefined {
  const verbatim = CSHARP_VERBATIM.exec(code.slice(index));
  if (verbatim) {
    let cursor = index + verbatim[0].length;
    while (cursor < code.length) {
      if (code.charAt(cursor) === '"') {
        if (code.charAt(cursor + 1) === '"') {
          cursor += 2;
          continue;
        }
        return { end: cursor + 1, closed: true };
      }
      cursor += 1;
    }
    return { end: code.length, closed: false };
  }

  const raw = CSHARP_RAW.exec(code.slice(index));
  if (!raw) return undefined;
  return closedScan(code, index + raw[0].length, '"""');
}

function rawStringScan(
  code: string,
  index: number,
  kind: CodeLanguageProfile['rawStrings'],
): ScanResult | undefined {
  if (kind === 'rust') return rustRawScan(code, index);
  if (kind === 'cpp') return cppRawScan(code, index);
  if (kind === 'swift') return swiftRawScan(code, index);
  if (kind === 'csharp') return csharpRawScan(code, index);
  return undefined;
}

function heredocScan(
  code: string,
  index: number,
  kind: CodeLanguageProfile['heredocs'],
): ScanResult | undefined {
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
    if (kind === 'php' && line.endsWith(';')) line = line.slice(0, -1).trimEnd();
    if (line === delimiter) {
      return { end: lineEnd === -1 ? code.length : lineEnd + 1, closed: true };
    }
    if (lineEnd === -1) break;
    cursor = lineEnd + 1;
  }

  return { end: code.length, closed: false };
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
  if ('([{,;:=!&|?+-*%^~'.includes(previous)) return true;
  if (!/[A-Za-z_$]/.test(previous)) return false;

  let start = cursor;
  while (start >= 0 && /[\w$]/.test(code.charAt(start))) start -= 1;
  return REGEX_PREFIX_WORDS.has(code.slice(start + 1, cursor + 1));
}

interface TemplateScan {
  end: number;
  closed: boolean;
  unclosedExpression?: number;
}

function templateExpressionEnd(
  code: string,
  index: number,
  profile: CodeLanguageProfile,
): { end: number; closed: boolean } {
  let depth = 1;
  let cursor = index;

  while (cursor < code.length) {
    const character = code.charAt(cursor);

    if (character === "'" || character === '"') {
      const quote = character;
      const rule = profile.strings?.find((item) => item.open === quote);
      cursor = scanLiteral(code, cursor, rule ?? { open: quote, close: quote, escape: true });
      continue;
    }

    if (character === '`') {
      const rule = profile.strings?.find((item) => item.open === '`');
      const nested = templateLiteralScan(
        code,
        cursor,
        rule ?? { open: '`', close: '`', escape: true, multiline: true, template: true },
        profile,
      );
      cursor = nested.end;
      continue;
    }

    if (character === '/' && code.charAt(cursor + 1) === '/') {
      const end = code.indexOf('\n', cursor);
      cursor = end === -1 ? code.length : end;
      continue;
    }

    if (character === '/' && code.charAt(cursor + 1) === '*') {
      const end = blockCommentEnd(code, cursor, '/*', '*/', profile.nestedBlockComments ?? false);
      cursor = end ?? code.length;
      continue;
    }

    if (profile.regex && character === '/' && regexAllowed(code, cursor)) {
      const end = regexEnd(code, cursor);
      if (end !== undefined) {
        cursor = end;
        continue;
      }
    }

    if (character === '{') {
      depth += 1;
    } else if (character === '}') {
      depth -= 1;
      if (depth === 0) return { end: cursor + 1, closed: true };
    }
    cursor += 1;
  }

  return { end: code.length, closed: false };
}

function templateLiteralScan(
  code: string,
  index: number,
  rule: CodeStringRule,
  profile: CodeLanguageProfile,
): TemplateScan {
  let cursor = index + rule.open.length;

  while (cursor < code.length) {
    if (rule.escape && code.charAt(cursor) === '\\') {
      cursor += 2;
      continue;
    }
    if (code.startsWith('${', cursor)) {
      const expression = templateExpressionEnd(code, cursor + 2, profile);
      if (!expression.closed) {
        return { end: code.length, closed: false, unclosedExpression: cursor };
      }
      cursor = expression.end;
      continue;
    }
    if (code.startsWith(rule.close, cursor)) {
      return { end: cursor + rule.close.length, closed: true };
    }
    cursor += 1;
  }

  return { end: code.length, closed: false };
}

function scanLiteral(code: string, index: number, rule: CodeStringRule): number {
  let cursor = index + rule.open.length;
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
    if (code.startsWith(rule.close, cursor)) return cursor + rule.close.length;
    if (!rule.multiline && code.charAt(cursor) === '\n') return cursor;
    cursor += 1;
  }
  return cursor;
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
      const scan = longBracketScan(code, index + 2);
      if (scan) {
        if (!scan.closed) {
          diagnostics.push(
            at(
              msg('Unterminated comment', { id: 'codeEditor.syntax.unterminatedComment' }),
              index,
              code.length,
            ),
          );
          fatal = true;
          break;
        }
        index = scan.end;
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
      const scan = heredocScan(code, index, profile.heredocs);
      if (scan) {
        if (!scan.closed) {
          diagnostics.push(
            at(
              msg('Unterminated heredoc', { id: 'codeEditor.syntax.unterminatedHeredoc' }),
              index,
              code.length,
            ),
          );
        }
        index = scan.end;
        continue;
      }
    }

    if (profile.rawStrings) {
      const scan = rawStringScan(code, index, profile.rawStrings);
      if (scan) {
        if (!scan.closed) {
          diagnostics.push(
            at(
              msg('Unterminated raw string', {
                id: 'codeEditor.syntax.unterminatedRawString',
              }),
              index,
              code.length,
            ),
          );
        }
        index = scan.end;
        continue;
      }
    }

    if (profile.longBrackets && code.charAt(index) === '[') {
      const scan = longBracketScan(code, index);
      if (scan) {
        if (!scan.closed) {
          diagnostics.push(
            at(
              msg('Unterminated raw string', {
                id: 'codeEditor.syntax.unterminatedRawString',
              }),
              index,
              code.length,
            ),
          );
        }
        index = scan.end;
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
      const lineEnd = code.indexOf('\n', index);
      diagnostics.push(
        at(
          msg('Unterminated regular expression', {
            id: 'codeEditor.syntax.unterminatedRegex',
          }),
          index,
          lineEnd === -1 ? code.length : lineEnd,
        ),
      );
      index = lineEnd === -1 ? code.length : lineEnd;
      continue;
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
      if (rule.template) {
        const scan = templateLiteralScan(code, index, rule, profile);
        if (scan.unclosedExpression !== undefined) {
          diagnostics.push(
            at(
              msg('Unterminated template expression', {
                id: 'codeEditor.syntax.unterminatedTemplate',
              }),
              scan.unclosedExpression,
              code.length,
            ),
          );
          index = scan.end;
          continue;
        }
        if (!scan.closed) {
          diagnostics.push(
            at(
              msg('Unterminated string', { id: 'codeEditor.syntax.unterminatedString' }),
              index,
              Math.max(index + rule.open.length, scan.end),
            ),
          );
          fatal = true;
          break;
        }
        index = scan.end;
        continue;
      }

      const end = scanLiteral(code, index, rule);
      const closed = end > index && code.startsWith(rule.close, end - rule.close.length);

      if (!closed) {
        diagnostics.push(
          at(
            msg('Unterminated string', { id: 'codeEditor.syntax.unterminatedString' }),
            index,
            Math.max(index + rule.open.length, Math.min(end, code.length)),
          ),
        );
        fatal = true;
        break;
      }

      index = end;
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

function attributeValue(tag: string, name: string): string | undefined {
  const pattern = new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const match = pattern.exec(tag);
  return match?.[1] ?? match?.[2] ?? match?.[3];
}

function jsxPreviousWord(code: string, index: number): string {
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(code.charAt(cursor))) cursor -= 1;
  if (cursor < 0 || !/[A-Za-z_$]/.test(code.charAt(cursor))) return '';
  let start = cursor;
  while (start >= 0 && /[\w$]/.test(code.charAt(start))) start -= 1;
  return code.slice(start + 1, cursor + 1);
}

function jsxTagAllowed(code: string, index: number): boolean {
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(code.charAt(cursor))) cursor -= 1;
  if (cursor < 0) return true;
  const previous = code.charAt(cursor);
  if ('([{,;:=!&|?+-*%^~<>'.includes(previous)) return true;
  if (!/[A-Za-z_$]/.test(previous)) return false;
  return JSX_PREFIX_WORDS.has(jsxPreviousWord(code, cursor + 1));
}

function jsxRegexAllowed(code: string, index: number): boolean {
  const word = jsxPreviousWord(code, index);
  if (word) return JSX_PREFIX_WORDS.has(word);
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(code.charAt(cursor))) cursor -= 1;
  if (cursor < 0) return true;
  return '([{,;:=!&|?+-*%^~'.includes(code.charAt(cursor));
}

function jsxStringEnd(code: string, index: number, quote: string): number {
  let cursor = index + 1;
  while (cursor < code.length) {
    const character = code.charAt(cursor);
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

function jsxTemplateEnd(code: string, index: number): number {
  let cursor = index + 1;
  while (cursor < code.length) {
    const character = code.charAt(cursor);
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === '`') return cursor + 1;
    cursor += 1;
  }
  return cursor;
}

function jsxRegexEnd(code: string, index: number): number {
  let cursor = index + 1;
  let inClass = false;
  while (cursor < code.length) {
    const character = code.charAt(cursor);
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === '\n') return index;
    if (character === '[') inClass = true;
    else if (character === ']') inClass = false;
    else if (character === '/' && !inClass) return cursor + 1;
    cursor += 1;
  }
  return index;
}

function jsxExpressionEnd(code: string, index: number): number {
  let cursor = index + 1;
  let depth = 1;

  while (cursor < code.length) {
    const character = code.charAt(cursor);
    if (character === "'" || character === '"') {
      cursor = jsxStringEnd(code, cursor, character);
      continue;
    }
    if (character === '`') {
      cursor = jsxTemplateEnd(code, cursor);
      continue;
    }
    if (character === '/' && code.charAt(cursor + 1) === '/') {
      const end = code.indexOf('\n', cursor);
      cursor = end === -1 ? code.length : end;
      continue;
    }
    if (character === '/' && code.charAt(cursor + 1) === '*') {
      const end = code.indexOf('*/', cursor + 2);
      cursor = end === -1 ? code.length : end + 2;
      continue;
    }
    if (character === '/' && jsxRegexAllowed(code, cursor)) {
      const end = jsxRegexEnd(code, cursor);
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

  return code.length;
}

interface JsxTag {
  end: number;
  name: string;
  closing: boolean;
  selfClosing: boolean;
  terminated: boolean;
  quote?: number;
}

function parseJsxTag(code: string, start: number): JsxTag | undefined {
  let cursor = start + 1;
  const closing = code.charAt(cursor) === '/';
  if (closing) cursor += 1;

  JSX_NAME.lastIndex = cursor;
  const name = JSX_NAME.exec(code)?.[0] ?? '';
  if (!name && !closing && code.charAt(cursor) !== '>') return undefined;
  cursor += name.length;

  while (cursor < code.length) {
    const character = code.charAt(cursor);
    if (character === '"' || character === "'") {
      const end = jsxStringEnd(code, cursor, character);
      if (code.charAt(end - 1) !== character) {
        return {
          end,
          name,
          closing,
          selfClosing: false,
          terminated: false,
          quote: cursor,
        };
      }
      cursor = end;
      continue;
    }
    if (character === '{') {
      cursor = jsxExpressionEnd(code, cursor);
      continue;
    }
    if (character === '>') {
      return {
        end: cursor + 1,
        name,
        closing,
        selfClosing: code.charAt(cursor - 1) === '/',
        terminated: true,
      };
    }
    cursor += 1;
  }

  return { end: code.length, name, closing, selfClosing: false, terminated: false };
}

function collectExpressionTextRanges(
  code: string,
  start: number,
  end: number,
  ranges: Range[],
): void {
  let index = start;

  while (index < end) {
    const character = code.charAt(index);
    if (character === '/' && code.charAt(index + 1) === '/') {
      const lineEnd = code.indexOf('\n', index);
      index = lineEnd === -1 || lineEnd > end ? end : lineEnd;
      continue;
    }
    if (character === '/' && code.charAt(index + 1) === '*') {
      const blockEnd = code.indexOf('*/', index + 2);
      index = blockEnd === -1 || blockEnd + 2 > end ? end : blockEnd + 2;
      continue;
    }
    if (character === "'" || character === '"') {
      index = jsxStringEnd(code, index, character);
      continue;
    }
    if (character === '`') {
      index = jsxTemplateEnd(code, index);
      continue;
    }
    if (character === '/' && jsxRegexAllowed(code, index)) {
      const regex = jsxRegexEnd(code, index);
      if (regex > index) {
        index = regex;
        continue;
      }
    }
    if (character === '<' && jsxTagAllowed(code, index)) {
      const after = jsxElementTextRanges(code, index, ranges);
      if (after !== undefined) {
        index = after;
        continue;
      }
    }
    index += 1;
  }
}

function jsxElementTextRanges(code: string, start: number, ranges: Range[]): number | undefined {
  const open = parseJsxTag(code, start);
  if (!open || open.closing) return undefined;
  if (open.selfClosing) return open.end;

  let cursor = open.end;

  while (cursor < code.length) {
    const character = code.charAt(cursor);
    if (character === '{') {
      const end = jsxExpressionEnd(code, cursor);
      collectExpressionTextRanges(code, cursor + 1, end - 1, ranges);
      cursor = end;
      continue;
    }
    if (character === '<') {
      const tag = parseJsxTag(code, cursor);
      if (!tag) {
        cursor += 1;
        continue;
      }
      if (tag.closing) return tag.end;
      const after = jsxElementTextRanges(code, cursor, ranges);
      cursor = after ?? tag.end;
      continue;
    }

    const textStart = cursor;
    while (cursor < code.length && code.charAt(cursor) !== '<' && code.charAt(cursor) !== '{') {
      cursor += 1;
    }
    if (cursor > textStart) ranges.push({ start: textStart, end: cursor });
  }

  return code.length;
}

function jsxTextRanges(code: string): Range[] {
  const ranges: Range[] = [];
  let index = 0;

  while (index < code.length) {
    const character = code.charAt(index);
    if (character === '/' && code.charAt(index + 1) === '/') {
      const end = code.indexOf('\n', index);
      index = end === -1 ? code.length : end;
      continue;
    }
    if (character === '/' && code.charAt(index + 1) === '*') {
      const end = code.indexOf('*/', index + 2);
      index = end === -1 ? code.length : end + 2;
      continue;
    }
    if (character === "'" || character === '"') {
      index = jsxStringEnd(code, index, character);
      continue;
    }
    if (character === '`') {
      index = jsxTemplateEnd(code, index);
      continue;
    }
    if (character === '/' && jsxRegexAllowed(code, index)) {
      const end = jsxRegexEnd(code, index);
      if (end > index) {
        index = end;
        continue;
      }
    }
    if (character === '<' && jsxTagAllowed(code, index)) {
      const after = jsxElementTextRanges(code, index, ranges);
      if (after !== undefined) {
        index = after;
        continue;
      }
    }
    index += 1;
  }

  return ranges;
}

function maskJsxText(code: string, ranges: readonly Range[]): string {
  if (ranges.length === 0) return code;
  const characters = code.split('');
  for (const range of ranges) {
    for (let index = range.start; index < range.end; index += 1) {
      const character = characters[index];
      if (character !== '\n' && character !== '\r') characters[index] = ' ';
    }
  }
  return characters.join('');
}

function jsxTagDiagnostics(code: string, depth = 0): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  const stack: Array<{ name: string; index: number }> = [];
  let index = 0;

  while (index < code.length) {
    const character = code.charAt(index);

    if (stack.length > 0 && character !== '<' && character !== '{') {
      index += 1;
      continue;
    }

    if (character === '/' && code.charAt(index + 1) === '/') {
      const end = code.indexOf('\n', index);
      index = end === -1 ? code.length : end;
      continue;
    }
    if (character === '/' && code.charAt(index + 1) === '*') {
      const end = code.indexOf('*/', index + 2);
      index = end === -1 ? code.length : end + 2;
      continue;
    }
    if (character === "'" || character === '"') {
      index = jsxStringEnd(code, index, character);
      continue;
    }
    if (character === '`') {
      index = jsxTemplateEnd(code, index);
      continue;
    }
    if (character === '/' && jsxRegexAllowed(code, index)) {
      const end = jsxRegexEnd(code, index);
      if (end > index) {
        index = end;
        continue;
      }
    }
    if (character === '{' && depth < MAX_EMBEDDED_DEPTH) {
      const end = jsxExpressionEnd(code, index);
      if (end > index + 1) {
        diagnostics.push(
          ...shiftDiagnostics(
            jsxTagDiagnostics(code.slice(index + 1, end - 1), depth + 1),
            index + 1,
          ),
        );
      }
      index = end;
      continue;
    }
    if (character === '<' && (stack.length > 0 || jsxTagAllowed(code, index))) {
      const tag = parseJsxTag(code, index);
      if (tag) {
        if (!tag.terminated) {
          if (tag.quote !== undefined) {
            diagnostics.push(
              at(
                msg('Unterminated attribute value', {
                  id: 'codeEditor.syntax.unterminatedAttribute',
                }),
                tag.quote,
                code.length,
              ),
            );
          } else {
            diagnostics.push(
              at(
                msg('Unterminated tag', { id: 'codeEditor.syntax.unterminatedTag' }),
                index,
                code.length,
              ),
            );
          }
          break;
        }

        if (tag.closing) {
          const position = stack.map((entry) => entry.name).lastIndexOf(tag.name);
          if (position === -1) {
            diagnostics.push({
              message: `${msg('Unexpected closing tag', {
                id: 'codeEditor.syntax.unexpectedTag',
              })} </${tag.name}>`,
              severity: 'error',
              start: index,
              end: tag.end,
            });
          } else {
            if (position < stack.length - 1) {
              diagnostics.push({
                message: `${msg('Mismatched closing tag', {
                  id: 'codeEditor.syntax.mismatchedTag',
                })} </${tag.name}>`,
                severity: 'error',
                start: index,
                end: tag.end,
              });
            }
            stack.length = position;
          }
        } else if (!tag.selfClosing) {
          stack.push({ name: tag.name, index });
        }

        index = tag.end;
        continue;
      }
    }
    index += 1;
  }

  for (const entry of stack) {
    diagnostics.push({
      message: `${msg('Unclosed tag', { id: 'codeEditor.syntax.unclosedTag' })} <${entry.name}>`,
      severity: 'error',
      start: entry.index,
      end: Math.min(entry.index + entry.name.length + 2, code.length),
    });
  }

  return diagnostics;
}

function rawTextLanguage(tag: string, name: string): string {
  if (name === 'style') {
    const lang = attributeValue(tag, 'lang');
    return lang === 'scss' || lang === 'sass' ? 'scss' : 'css';
  }

  const type = attributeValue(tag, 'type')?.toLowerCase();
  if (type?.includes('json')) return 'json';
  const lang = attributeValue(tag, 'lang')?.toLowerCase();
  if (lang === 'ts' || lang === 'typescript' || type?.includes('typescript')) {
    return 'typescript';
  }
  return 'javascript';
}

function templateQuotedEnd(code: string, index: number, limit: number): number {
  const quote = code.charAt(index);
  let cursor = index + 1;
  while (cursor < limit) {
    const character = code.charAt(cursor);
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === quote) return cursor + 1;
    cursor += 1;
  }
  return cursor;
}

function templateBraceEnd(code: string, index: number, limit: number): number {
  let depth = 1;
  let cursor = index + 1;
  while (cursor < limit) {
    const character = code.charAt(cursor);
    if (character === "'" || character === '"' || character === '`') {
      cursor = templateQuotedEnd(code, cursor, limit);
      continue;
    }
    if (code.startsWith('//', cursor)) {
      const newline = code.indexOf('\n', cursor);
      cursor = newline === -1 || newline > limit ? limit : newline;
      continue;
    }
    if (code.startsWith('/*', cursor)) {
      const close = code.indexOf('*/', cursor + 2);
      cursor = close === -1 || close > limit ? limit : close + 2;
      continue;
    }
    if (character === '{') depth += 1;
    else if (character === '}') {
      depth -= 1;
      if (depth === 0) return cursor + 1;
    }
    cursor += 1;
  }
  return -1;
}

function templateMustacheEnd(code: string, index: number, limit: number): number {
  let depth = 0;
  let cursor = index + 2;
  while (cursor < limit) {
    const character = code.charAt(cursor);
    if (character === "'" || character === '"' || character === '`') {
      cursor = templateQuotedEnd(code, cursor, limit);
      continue;
    }
    if (character === '{') depth += 1;
    else if (character === '}') {
      if (depth > 0) depth -= 1;
      else if (code.charAt(cursor + 1) === '}') return cursor + 2;
    }
    cursor += 1;
  }
  return -1;
}

function templateExpressionDiagnostics(
  code: string,
  start: number,
  end: number,
  language: string,
  depth: number,
): CodeDiagnostic[] {
  if (language !== 'vue' && language !== 'astro') return [];

  const diagnostics: CodeDiagnostic[] = [];
  let cursor = start;

  while (cursor < end) {
    if (language === 'vue') {
      const open = code.indexOf('{{', cursor);
      if (open === -1 || open >= end) break;
      const close = templateMustacheEnd(code, open, end);
      if (close === -1) break;
      diagnostics.push(
        ...shiftDiagnostics(
          analyze(code.slice(open + 2, close - 2), 'javascript', depth),
          open + 2,
        ),
      );
      cursor = close;
      continue;
    }

    const open = code.indexOf('{', cursor);
    if (open === -1 || open >= end) break;
    const close = templateBraceEnd(code, open, end);
    if (close === -1) break;
    diagnostics.push(
      ...shiftDiagnostics(analyze(code.slice(open + 1, close - 1), 'typescript', depth), open + 1),
    );
    cursor = close;
  }

  return diagnostics;
}

function markupDiagnostics(code: string, language: string, depth = 0): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  const stack: OpenTag[] = [];
  let index = 0;

  if (language === 'astro' && code.startsWith('---')) {
    const end = code.indexOf('\n---', 3);
    if (end !== -1) {
      diagnostics.push(
        ...shiftDiagnostics(analyze(code.slice(4, end), 'typescript', depth + 1), 4),
      );
      index = end + 4;
    }
  }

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
      const end = next === -1 ? code.length : next;
      if (depth < MAX_EMBEDDED_DEPTH) {
        diagnostics.push(...templateExpressionDiagnostics(code, index, end, language, depth + 1));
      }
      index = end;
      continue;
    }

    const tagStart = index;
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
      const contentEnd = closeIndex === -1 ? code.length : closeIndex;

      if (depth < MAX_EMBEDDED_DEPTH && contentEnd > index) {
        const language = rawTextLanguage(code.slice(tagStart, afterTag), lower);
        diagnostics.push(
          ...shiftDiagnostics(analyze(code.slice(index, contentEnd), language, depth + 1), index),
        );
      }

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

function inlineCodeDiagnostics(line: string, offset: number): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  let cursor = 0;

  while (cursor < line.length) {
    const start = line.indexOf('`', cursor);
    if (start === -1) break;

    let run = 1;
    while (line.charAt(start + run) === '`') run += 1;
    const close = line.indexOf('`'.repeat(run), start + run);
    if (close === -1) {
      diagnostics.push(
        at(
          msg('Unclosed inline code', { id: 'codeEditor.syntax.unclosedInlineCode' }),
          offset + start,
          offset + line.length,
        ),
      );
      break;
    }
    cursor = close + run;
  }

  return diagnostics;
}

function fenceDiagnostics(code: string, depth = 0): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  let open:
    | { character: string; length: number; index: number; bodyStart: number; info: string }
    | undefined;
  let offset = 0;

  const analyzeBody = (entry: NonNullable<typeof open>, end: number): void => {
    if (entry.bodyStart >= end || depth >= MAX_EMBEDDED_DEPTH) return;
    const info = entry.info.split(/\s+/)[0] ?? '';
    if (!info) return;
    const language = resolveCodeLanguage({ language: info });
    if (language === 'plaintext' || language === 'markdown') return;
    diagnostics.push(
      ...shiftDiagnostics(
        analyze(code.slice(entry.bodyStart, end), language, depth + 1),
        entry.bodyStart,
      ),
    );
  };

  for (const line of code.split('\n')) {
    const lineStart = offset;
    const match = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);

    if (open) {
      if (match?.[1] && match[1].charAt(0) === open.character && match[1].length >= open.length) {
        analyzeBody(open, lineStart);
        open = undefined;
      }
    } else if (match?.[1]) {
      open = {
        character: match[1].charAt(0),
        length: match[1].length,
        index: lineStart + (match.index ?? 0),
        bodyStart: lineStart + line.length + 1,
        info: (match[2] ?? '').trim(),
      };
    } else {
      diagnostics.push(...inlineCodeDiagnostics(line, lineStart));
    }

    offset += line.length + 1;
  }

  if (open) {
    analyzeBody(open, code.length);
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
  let hunk:
    | {
        index: number;
        oldCount: number;
        newCount: number;
        oldActual: number;
        newActual: number;
      }
    | undefined;

  const finish = (): void => {
    if (!hunk) return;
    if (hunk.oldActual !== hunk.oldCount || hunk.newActual !== hunk.newCount) {
      diagnostics.push({
        message: msg('Invalid diff hunk range', { id: 'codeEditor.syntax.invalidHunkRange' }),
        severity: 'error',
        start: hunk.index,
        end: hunk.index + 1,
      });
    }
    hunk = undefined;
  };

  for (const line of code.split('\n')) {
    const lineStart = offset;
    const match = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);

    if (line.startsWith('@@')) {
      finish();
      if (match) {
        hunk = {
          index: lineStart,
          oldCount: match[2] === undefined ? 1 : Number(match[2]),
          newCount: match[4] === undefined ? 1 : Number(match[4]),
          oldActual: 0,
          newActual: 0,
        };
      } else {
        diagnostics.push({
          message: msg('Invalid diff hunk', { id: 'codeEditor.syntax.invalidHunk' }),
          severity: 'error',
          start: lineStart,
          end: lineStart + line.length,
        });
      }
    } else if (hunk) {
      if (line.startsWith('+')) hunk.newActual += 1;
      else if (line.startsWith('-')) hunk.oldActual += 1;
      else if (line.startsWith(' ') || line === '') {
        hunk.oldActual += 1;
        hunk.newActual += 1;
      }
    }

    offset += line.length + 1;
  }

  finish();
  return diagnostics;
}

/**
 * Diagnoses the code embedded in interpolated strings with the same regions the
 * highlighter uses, keeping offsets relative to the parent document.
 */
function interpolationDiagnostics(
  code: string,
  language: string,
  profile: CodeLanguageProfile,
  depth: number,
): CodeDiagnostic[] {
  const patterns = INTERPOLATED_STRINGS[language];
  if (!patterns || depth > MAX_EMBEDDED_DEPTH) return [];

  const regions = interpolationRegions(code, {
    language,
    patterns,
    stringRules: profile.strings,
    lineComments: profile.lineComments,
    lineCommentBoundary: profile.lineCommentBoundary,
    blockComment: profile.blockComments?.[0]
      ? [profile.blockComments[0].open, profile.blockComments[0].close]
      : undefined,
    regex: profile.regex,
  });
  const diagnostics: CodeDiagnostic[] = [];

  for (const region of regions) {
    if (!region.language) continue;
    const inner = code.slice(region.start, region.end);
    const innerProfile = getLanguageProfile(region.language) ?? profile;
    diagnostics.push(...shiftDiagnostics(lexicalDiagnostics(inner, innerProfile), region.start));
    diagnostics.push(
      ...shiftDiagnostics(
        interpolationDiagnostics(inner, region.language, innerProfile, depth + 1),
        region.start,
      ),
    );
  }

  return diagnostics;
}

function analyze(code: string, language: string, depth: number): CodeDiagnostic[] {
  const profile = getLanguageProfile(language);
  if (!profile || language === 'plaintext') return [];
  if (profile.jsx) {
    const masked = maskJsxText(code, jsxTextRanges(code));
    return [...lexicalDiagnostics(masked, profile), ...jsxTagDiagnostics(code)];
  }
  if (profile.markup) return markupDiagnostics(code, language, depth);
  if (profile.fences) return fenceDiagnostics(code, depth);
  if (profile.diff) return diffDiagnostics(code);

  const diagnostics = lexicalDiagnostics(code, profile);
  if (!profile.strings?.some((rule) => rule.template)) {
    diagnostics.push(...interpolationDiagnostics(code, language, profile, 0));
  }
  return diagnostics;
}

/** Returns structural syntax diagnostics for a canonical language id. */
export function syntaxDiagnostics(code: string, language: string): CodeDiagnostic[] {
  return finalizeDiagnostics(analyze(code, language, 0), code.length);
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
