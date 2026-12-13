import { msg } from '@lumbre-ui/core/i18n';
import type { CodeDiagnostic, CodeDiagnosticProvider } from '../diagnostic.js';

interface StringRule {
  open: string;
  close: string;
  /** Allows the string to span lines, as in template or triple-quoted strings. */
  multiline?: boolean;
  /** Honors a backslash escape. */
  escape?: boolean;
  /** Treats a doubled closing delimiter as an escaped delimiter, as in SQL. */
  doubled?: boolean;
}

interface CommentRule {
  open: string;
  close: string;
}

interface StructuralProfile {
  lineComments?: readonly string[];
  /** Only treats a line comment as a comment at the start or after whitespace. */
  lineCommentBoundary?: boolean;
  blockComments?: readonly CommentRule[];
  strings?: readonly StringRule[];
  /** Checks `()`, `[]` and `{}` balance. Defaults to true for lexical profiles. */
  brackets?: boolean;
  /** Scans balanced HTML/XML tags instead of lexical constructs. */
  markup?: boolean;
  /** Scans Markdown code fences. */
  fences?: boolean;
  /** Scans unified diff hunk headers. */
  diff?: boolean;
}

const SINGLE_QUOTE: StringRule = { open: "'", close: "'", escape: true };
const DOUBLE_QUOTE: StringRule = { open: '"', close: '"', escape: true };
const SQL_SINGLE_QUOTE: StringRule = { open: "'", close: "'", escape: true, doubled: true };
const BACKTICK: StringRule = { open: '`', close: '`', escape: true, multiline: true };
const RAW_BACKTICK: StringRule = { open: '`', close: '`', multiline: true };
const TRIPLE_DOUBLE: StringRule = { open: '"""', close: '"""', escape: true, multiline: true };
const TRIPLE_SINGLE: StringRule = { open: "'''", close: "'''", escape: true, multiline: true };

const C_BLOCK: CommentRule = { open: '/*', close: '*/' };

function cLike(strings: readonly StringRule[] = [SINGLE_QUOTE, DOUBLE_QUOTE]): StructuralProfile {
  return {
    lineComments: ['//'],
    blockComments: [C_BLOCK],
    strings,
    brackets: true,
  };
}

const PROFILES: Record<string, StructuralProfile> = {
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

function stringRuleAt(
  code: string,
  index: number,
  rules: readonly StringRule[],
): StringRule | undefined {
  return rules.find((rule) => code.startsWith(rule.open, index));
}

function commentAt(
  code: string,
  index: number,
  rules: readonly string[],
  boundary: boolean,
): string | undefined {
  const match = rules.find((prefix) => code.startsWith(prefix, index));
  if (!match) return undefined;
  if (!boundary || index === 0) return match;
  return /[\s;]/.test(code.charAt(index - 1)) ? match : undefined;
}

function lexicalDiagnostics(code: string, profile: StructuralProfile): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  const stack: Array<{ character: string; index: number }> = [];
  const lineComments = [...(profile.lineComments ?? [])].sort((a, b) => b.length - a.length);
  const blockComments = [...(profile.blockComments ?? [])].sort(
    (a, b) => b.open.length - a.open.length,
  );
  const strings = [...(profile.strings ?? [])].sort((a, b) => b.open.length - a.open.length);
  const checkBrackets = profile.brackets !== false;
  let index = 0;
  let fatal = false;

  while (index < code.length) {
    const lineComment = commentAt(code, index, lineComments, profile.lineCommentBoundary ?? false);
    if (lineComment) {
      const end = code.indexOf('\n', index);
      index = end === -1 ? code.length : end;
      continue;
    }

    const blockComment = blockComments.find((rule) => code.startsWith(rule.open, index));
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

    const rule = stringRuleAt(code, index, strings);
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
  const profile = PROFILES[language];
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
  return Object.keys(PROFILES).filter((language) => language !== 'plaintext');
}
