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

interface OpenTag {
  name: string;
  index: number;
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

function lexicalDiagnostics(code: string, profile: CodeLanguageProfile): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  const stack: Array<{ character: string; index: number }> = [];
  const lineComments = profile.lineComments ?? [];
  const blockComments = profile.blockComments ?? [];
  const strings = profile.strings ?? [];
  const checkBrackets = profile.brackets !== false;
  let index = 0;
  let fatal = false;

  while (index < code.length) {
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
      const end = code.indexOf(blockComment.close, index + blockComment.open.length);
      if (end === -1) {
        diagnostics.push({
          message: msg('Unterminated comment', { id: 'codeEditor.syntax.unterminatedComment' }),
          severity: 'error',
          start: index,
          end: code.length,
        });
        fatal = true;
        break;
      }
      index = end + blockComment.close.length;
      continue;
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
  const match = /^[A-Za-z][\w:.-]*/.exec(code.slice(index));
  return match?.[0] ?? '';
}

function tagEnd(code: string, index: number): { end: number; quote?: number } {
  let cursor = index;
  let quote: string | undefined;
  let quoteStart = -1;

  while (cursor < code.length) {
    const character = code.charAt(cursor);
    if (quote) {
      if (character === quote) quote = undefined;
    } else if (character === '"' || character === "'") {
      quote = character;
      quoteStart = cursor;
    } else if (character === '>') {
      return { end: cursor + 1 };
    }
    cursor += 1;
  }

  return { end: code.length, quote: quoteStart };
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

    const { end: afterTag, quote } = tagEnd(code, nameStart + name.length);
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
    if (afterTag > code.length) {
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
