import type { CodeHighlighter, CodeLine, CodeTokenType } from '../tokens.js';
import { createRoutedHighlighter, type CodeRegion } from '../regions.js';
import { createCodeHighlighter, type CodeHighlighterDefinition } from './tokenizer.js';

const JS_KEYWORDS = [
  'as',
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'export',
  'extends',
  'finally',
  'for',
  'from',
  'function',
  'get',
  'if',
  'import',
  'in',
  'instanceof',
  'let',
  'new',
  'of',
  'return',
  'set',
  'static',
  'super',
  'switch',
  'throw',
  'try',
  'typeof',
  'var',
  'void',
  'while',
  'with',
  'yield',
];

const JS_TYPES = [
  'AbortController',
  'AbortSignal',
  'Array',
  'ArrayBuffer',
  'Atomics',
  'BigInt',
  'BigInt64Array',
  'BigUint64Array',
  'Blob',
  'Boolean',
  'DataView',
  'Date',
  'Error',
  'Event',
  'EventTarget',
  'File',
  'Float32Array',
  'Float64Array',
  'FormData',
  'Function',
  'Headers',
  'Int8Array',
  'Int16Array',
  'Int32Array',
  'Intl',
  'IntersectionObserver',
  'JSON',
  'Map',
  'Math',
  'MutationObserver',
  'Number',
  'Object',
  'Performance',
  'Promise',
  'Proxy',
  'Reflect',
  'RegExp',
  'Request',
  'ResizeObserver',
  'Response',
  'Set',
  'SharedArrayBuffer',
  'String',
  'Symbol',
  'TextDecoder',
  'TextEncoder',
  'URL',
  'URLSearchParams',
  'Uint8Array',
  'Uint8ClampedArray',
  'Uint16Array',
  'Uint32Array',
  'WeakMap',
  'WeakSet',
  'WebAssembly',
  'WebSocket',
  'console',
  'crypto',
  'document',
  'fetch',
  'globalThis',
  'history',
  'localStorage',
  'location',
  'navigator',
  'sessionStorage',
  'setTimeout',
  'clearTimeout',
  'setInterval',
  'clearInterval',
  'queueMicrotask',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'structuredClone',
  'window',
];

const TS_KEYWORDS = [
  ...JS_KEYWORDS,
  'abstract',
  'accessor',
  'asserts',
  'declare',
  'enum',
  'implements',
  'infer',
  'interface',
  'intrinsic',
  'is',
  'keyof',
  'module',
  'namespace',
  'noInfer',
  'override',
  'private',
  'protected',
  'public',
  'readonly',
  'satisfies',
  'type',
  'using',
];

const TS_TYPES = [
  ...JS_TYPES,
  'Awaited',
  'Capitalize',
  'ConstructorParameters',
  'Exclude',
  'Extract',
  'InstanceType',
  'Lowercase',
  'NoInfer',
  'NonNullable',
  'Omit',
  'OmitThisParameter',
  'Parameters',
  'Partial',
  'Pick',
  'PropertyKey',
  'Readonly',
  'Record',
  'Required',
  'ReturnType',
  'ThisParameterType',
  'ThisType',
  'Uncapitalize',
  'Uppercase',
  'any',
  'bigint',
  'boolean',
  'never',
  'number',
  'object',
  'string',
  'symbol',
  'unknown',
];

const CSS_UNITS =
  /(?:px|rem|em|%|vh|vw|vmin|vmax|s|ms|deg|rad|turn|fr|ch|ex|pt|pc|cm|mm|in|dpi|dpcm|dppx)/y;
const CSS_IDENTIFIER = /[A-Za-z_-][\w-]*/y;

const CSS_CONSTANTS = [
  'absolute',
  'auto',
  'block',
  'bold',
  'border-box',
  'bottom',
  'center',
  'contain',
  'content-box',
  'contents',
  'cover',
  'currentColor',
  'end',
  'fixed',
  'flex',
  'grid',
  'hidden',
  'inherit',
  'initial',
  'inline',
  'inline-block',
  'italic',
  'left',
  'none',
  'normal',
  'nowrap',
  'relative',
  'revert',
  'revert-layer',
  'right',
  'scroll',
  'start',
  'static',
  'sticky',
  'top',
  'transparent',
  'unset',
  'visible',
  'wrap',
];

const javascript: CodeHighlighterDefinition = {
  id: 'javascript',
  languages: ['javascript'],
  keywords: JS_KEYWORDS,
  types: JS_TYPES,
  constants: ['null', 'undefined', 'NaN', 'Infinity'],
  strings: ["'", '"', '`'],
  interpolatedStrings: [
    {
      open: '`',
      close: '`',
      multiline: true,
      escape: true,
      interpolations: [{ open: '${', close: '}' }],
    },
  ],
  multilineQuotes: ['`'],
  regex: true,
  lineComments: ['//'],
  blockComment: ['/*', '*/'],
  functions: true,
  properties: true,
  blockScopedProperties: true,
  typeNames: true,
};

const typescript: CodeHighlighterDefinition = {
  ...javascript,
  id: 'typescript',
  languages: ['typescript'],
  keywords: TS_KEYWORDS,
  types: TS_TYPES,
};

const json: CodeHighlighterDefinition = {
  id: 'json',
  languages: ['json'],
  constants: ['null'],
  strings: ['"'],
  lineComments: ['//'],
  blockComment: ['/*', '*/'],
  jsonKeys: true,
};

const css: CodeHighlighterDefinition = {
  id: 'css',
  languages: ['css'],
  keywords: ['important'],
  constants: CSS_CONSTANTS,
  strings: ['"', "'"],
  blockComment: ['/*', '*/'],
  atRules: true,
  blockScopedProperties: true,
  selectors: true,
  functions: true,
  hashColors: true,
  identifierPattern: CSS_IDENTIFIER,
  numberUnitPattern: CSS_UNITS,
};

const scss: CodeHighlighterDefinition = {
  ...css,
  id: 'scss',
  languages: ['scss'],
  lineComments: ['//'],
  variables: true,
  interpolatedStrings: [
    { open: '"', close: '"', escape: true, interpolations: [{ open: '#{', close: '}' }] },
    { open: "'", close: "'", escape: true, interpolations: [{ open: '#{', close: '}' }] },
  ],
};

const html: CodeHighlighterDefinition = {
  id: 'html',
  languages: ['html'],
  markup: true,
  strings: ['"', "'"],
};

const xml: CodeHighlighterDefinition = {
  id: 'xml',
  languages: ['xml'],
  markup: true,
  strings: ['"', "'"],
};

function markupTagEnd(source: string, index: number): number {
  let cursor = index;
  let quote = '';
  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (quote) {
      if (character === quote) quote = '';
    } else if (character === '"' || character === "'") {
      quote = character;
    } else if (character === '>') {
      return cursor + 1;
    }
    cursor += 1;
  }
  return -1;
}

function quotedEnd(source: string, index: number): number {
  const quote = source.charAt(index);
  let cursor = index + 1;
  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === quote) return cursor + 1;
    if (quote !== '`' && character === '\n') return cursor;
    cursor += 1;
  }
  return cursor;
}

function braceEnd(source: string, index: number): number {
  let depth = 1;
  let cursor = index + 1;
  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (character === '"' || character === "'" || character === '`') {
      cursor = quotedEnd(source, cursor);
      continue;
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

function mustacheEnd(source: string, index: number): number {
  let depth = 0;
  let cursor = index + 2;
  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (character === '"' || character === "'" || character === '`') {
      cursor = quotedEnd(source, cursor);
      continue;
    }
    if (character === '{') depth += 1;
    else if (character === '}') {
      if (depth > 0) depth -= 1;
      else if (source.charAt(cursor + 1) === '}') return cursor + 2;
    }
    cursor += 1;
  }
  return source.length;
}

type MarkupMode = 'html' | 'vue' | 'astro';

/**
 * Finds `<script>`/`<style>` bodies plus the template expressions of Vue and
 * Astro. Region starts after the opening `>` so the markup tokenizer still owns
 * the tags; Vue `{{...}}` and Astro `{...}` delimiters stay as operators.
 */
function markupRegions(source: string, mode: MarkupMode): CodeRegion[] {
  const regions: CodeRegion[] = [];
  let index = 0;

  while (index < source.length) {
    if (mode === 'astro' && index === 0 && source.startsWith('---')) {
      const end = source.indexOf('\n---', 3);
      if (end !== -1) {
        regions.push({ language: 'typescript', start: 4, end });
        index = end + 4;
        continue;
      }
    }

    if (source.startsWith('<!--', index)) {
      const end = source.indexOf('-->', index + 4);
      index = end === -1 ? source.length : end + 3;
      continue;
    }

    if (source.charAt(index) === '<') {
      const match = /^<(script|style)\b/i.exec(source.slice(index));
      if (match) {
        const name = match[1]!.toLowerCase();
        const openEnd = markupTagEnd(source, index + match[0].length);
        if (openEnd < 0) break;

        const closing = new RegExp(`</${name}\\s*>`, 'i').exec(source.slice(openEnd));
        const end = closing ? openEnd + closing.index : source.length;
        if (end > openEnd) {
          const attributes = source.slice(index, openEnd);
          const language =
            name === 'style'
              ? 'css'
              : /(?:lang|type)\s*=\s*["'](?:ts|typescript|text\/typescript)/i.test(attributes)
                ? 'typescript'
                : 'javascript';
          regions.push({ language, start: openEnd, end });
        }
        index = closing ? end + closing[0].length : source.length;
        continue;
      }

      const next = source.charAt(index + 1);
      if (next === '/' || next === '!' || next === '?' || /[A-Za-z]/.test(next)) {
        const end = markupTagEnd(source, index + 1);
        index = end < 0 ? source.length : end;
        continue;
      }
    }

    if (mode === 'vue' && source.startsWith('{{', index)) {
      const end = mustacheEnd(source, index);
      if (end > index + 2) {
        regions.push({ start: index, end: index + 2, token: 'operator' });
        regions.push({ language: 'javascript', start: index + 2, end: end - 2 });
        regions.push({ start: end - 2, end, token: 'operator' });
      }
      index = end;
      continue;
    }

    if (mode === 'astro' && source.charAt(index) === '{') {
      const end = braceEnd(source, index);
      if (end > index + 1) {
        regions.push({ start: index, end: index + 1, token: 'operator' });
        regions.push({ language: 'typescript', start: index + 1, end: end - 1 });
        regions.push({ start: end - 1, end, token: 'operator' });
      }
      index = end;
      continue;
    }

    index += 1;
  }

  return regions;
}

const shell: CodeHighlighterDefinition = {
  id: 'shell',
  languages: ['shell'],
  keywords: [
    'alias',
    'break',
    'case',
    'continue',
    'coproc',
    'declare',
    'do',
    'done',
    'elif',
    'else',
    'esac',
    'eval',
    'exec',
    'exit',
    'export',
    'fi',
    'for',
    'function',
    'if',
    'in',
    'local',
    'readonly',
    'return',
    'select',
    'set',
    'shift',
    'source',
    'then',
    'time',
    'trap',
    'typeset',
    'ulimit',
    'umask',
    'unset',
    'until',
    'wait',
    'while',
    'bg',
    'bind',
    'builtin',
    'caller',
    'cd',
    'command',
    'compgen',
    'complete',
    'compopt',
    'dirs',
    'disown',
    'echo',
    'enable',
    'fc',
    'fg',
    'getopts',
    'hash',
    'help',
    'history',
    'jobs',
    'kill',
    'let',
    'logout',
    'mapfile',
    'popd',
    'printf',
    'pushd',
    'pwd',
    'read',
    'readarray',
    'shopt',
    'suspend',
    'test',
    'times',
    'type',
    'unalias',
  ],
  strings: ["'", '"'],
  interpolatedStrings: [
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
  lineComments: ['#'],
  lineCommentBoundary: true,
  variables: true,
};

const sql: CodeHighlighterDefinition = {
  id: 'sql',
  languages: ['sql'],
  caseInsensitive: true,
  keywords: [
    'all',
    'alter',
    'and',
    'as',
    'asc',
    'begin',
    'between',
    'by',
    'case',
    'check',
    'commit',
    'constraint',
    'create',
    'cross',
    'cursor',
    'database',
    'declare',
    'default',
    'delete',
    'desc',
    'distinct',
    'drop',
    'else',
    'end',
    'except',
    'exists',
    'fetch',
    'foreign',
    'from',
    'full',
    'function',
    'grant',
    'group',
    'having',
    'if',
    'in',
    'index',
    'inner',
    'insert',
    'intersect',
    'into',
    'is',
    'join',
    'key',
    'lateral',
    'left',
    'like',
    'limit',
    'natural',
    'not',
    'offset',
    'on',
    'open',
    'or',
    'order',
    'outer',
    'over',
    'partition',
    'primary',
    'procedure',
    'references',
    'replace',
    'returning',
    'revoke',
    'right',
    'rollback',
    'schema',
    'select',
    'set',
    'table',
    'temp',
    'temporary',
    'then',
    'transaction',
    'trigger',
    'union',
    'unique',
    'update',
    'using',
    'values',
    'view',
    'when',
    'where',
    'window',
    'with',
    'add',
    'analyze',
    'any',
    'array',
    'authorization',
    'cast',
    'collate',
    'column',
    'comment',
    'concurrently',
    'conflict',
    'copy',
    'cycle',
    'deallocate',
    'deferrable',
    'discard',
    'do',
    'each',
    'escape',
    'exclude',
    'execute',
    'explain',
    'filter',
    'first',
    'following',
    'generated',
    'grouping',
    'groups',
    'ilike',
    'initially',
    'inline',
    'last',
    'listen',
    'lock',
    'match',
    'materialized',
    'merge',
    'notify',
    'nulls',
    'only',
    'option',
    'overlaps',
    'owner',
    'prepare',
    'preceding',
    'range',
    'recursive',
    'rename',
    'reset',
    'restart',
    'row',
    'rows',
    'sequence',
    'session',
    'share',
    'show',
    'statement',
    'tablespace',
    'truncate',
    'unbounded',
    'vacuum',
    'variadic',
    'verbose',
    'within',
    'without',
    'zone',
  ],
  types: [
    'bigint',
    'bigserial',
    'blob',
    'bool',
    'boolean',
    'bytea',
    'char',
    'date',
    'decimal',
    'double',
    'float',
    'int',
    'integer',
    'interval',
    'json',
    'jsonb',
    'numeric',
    'precision',
    'real',
    'serial',
    'smallint',
    'text',
    'time',
    'timestamp',
    'uuid',
    'varchar',
    'bit',
    'varbit',
    'money',
    'xml',
    'cidr',
    'inet',
    'macaddr',
    'point',
    'line',
    'lseg',
    'box',
    'path',
    'polygon',
    'circle',
    'tsvector',
    'tsquery',
    'int4range',
    'int8range',
    'numrange',
    'daterange',
    'tsrange',
    'tstzrange',
    'name',
    'oid',
    'regclass',
    'regtype',
  ],
  constants: ['null'],
  strings: ["'"],
  doubleQuoteEscape: true,
  lineComments: ['--'],
  blockComment: ['/*', '*/'],
  functions: true,
};

const diff: CodeHighlighterDefinition = {
  id: 'diff',
  languages: ['diff'],
  diff: true,
};

/** JavaScript highlighter. */
export const javascriptHighlighter: CodeHighlighter = createCodeHighlighter(javascript);
/** TypeScript highlighter. */
export const typescriptHighlighter: CodeHighlighter = createCodeHighlighter(typescript);
/** JSON and JSONC highlighter. */
export const jsonHighlighter: CodeHighlighter = createCodeHighlighter(json);
/** CSS highlighter. */
export const cssHighlighter: CodeHighlighter = createCodeHighlighter(css);
/** SCSS highlighter. */
export const scssHighlighter: CodeHighlighter = createCodeHighlighter(scss);
const htmlBase = createCodeHighlighter(html);

function resolveMarkupLanguage(language: string): CodeHighlighter {
  return language === 'css'
    ? cssHighlighter
    : language === 'typescript'
      ? typescriptHighlighter
      : javascriptHighlighter;
}

/** HTML highlighter with embedded script and style regions. */
export const htmlHighlighter: CodeHighlighter = createRoutedHighlighter({
  id: 'html',
  languages: ['html'],
  route: (code) => markupRegions(code, 'html'),
  fallback: htmlBase,
  fallbackLanguage: 'html',
  resolve: resolveMarkupLanguage,
});

/** Vue highlighter with script/style and `{{...}}` template regions. */
export const vueHighlighter: CodeHighlighter = createRoutedHighlighter({
  id: 'vue',
  languages: ['vue'],
  route: (code) => markupRegions(code, 'vue'),
  fallback: htmlBase,
  fallbackLanguage: 'html',
  resolve: resolveMarkupLanguage,
});

/** Astro highlighter with frontmatter, script/style and `{...}` regions. */
export const astroHighlighter: CodeHighlighter = createRoutedHighlighter({
  id: 'astro',
  languages: ['astro'],
  route: (code) => markupRegions(code, 'astro'),
  fallback: htmlBase,
  fallbackLanguage: 'html',
  resolve: resolveMarkupLanguage,
});
/** XML highlighter. */
export const xmlHighlighter: CodeHighlighter = createCodeHighlighter(xml);
/** Shell highlighter. */
export const shellHighlighter: CodeHighlighter = createCodeHighlighter(shell);
/** SQL highlighter. */
export const sqlHighlighter: CodeHighlighter = createCodeHighlighter(sql);
/** Diff and patch highlighter. */
export const diffHighlighter: CodeHighlighter = createCodeHighlighter(diff);

const LIT_TAG = /(?:^|[^\w$])(html|css|svg|unsafeCSS)\s*$/;

const EMBEDDED_HIGHLIGHTERS = {
  html: htmlHighlighter,
  css: cssHighlighter,
  svg: xmlHighlighter,
  unsafeCSS: cssHighlighter,
  js: typescriptHighlighter,
} as const;

type TemplateLanguage = keyof typeof EMBEDDED_HIGHLIGHTERS;

/** Accumulates highlighted fragments, keeping one token line per source line. */
class LitBuilder {
  readonly lines: CodeLine[] = [[]];

  newline(): void {
    this.lines.push([]);
  }

  push(type: CodeTokenType, value: string): void {
    if (!value) return;
    const line = this.lines[this.lines.length - 1]!;
    const previous = line[line.length - 1];
    if (previous && previous.type === type) previous.value += value;
    else line.push({ type, value });
  }
}

function appendLitSegment(builder: LitBuilder, text: string, language: TemplateLanguage): void {
  if (!text) return;
  const lines = EMBEDDED_HIGHLIGHTERS[language].tokenize(text, language);

  lines.forEach((tokens, index) => {
    if (index > 0) builder.newline();
    for (const token of tokens) builder.push(token.type, token.value);
  });
}

interface LitFrame {
  /** What the frame is scanning. */
  kind: 'code' | 'expression' | 'template';
  /** Language for template content; `js` for plain, untagged templates. */
  language: TemplateLanguage;
  /** Brace depth inside a `${...}` expression. */
  depth: number;
  /** Active string or comment inside code-like frames. */
  state: 'none' | 'single' | 'double' | 'line-comment' | 'block-comment';
  /** Start of the source segment that has not been highlighted yet. */
  segment: number;
}

function isRegexAllowed(source: string, index: number): boolean {
  let cursor = index - 1;
  while (cursor >= 0 && /\s/.test(source.charAt(cursor))) cursor -= 1;
  if (cursor < 0) return true;
  return '([{,;:=!&|?+-*%^~<>'.includes(source.charAt(cursor));
}

function skipRegex(source: string, index: number): number {
  let cursor = index + 1;
  let inCharacterClass = false;

  while (cursor < source.length) {
    const character = source.charAt(cursor);
    if (character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === '\n') return index;
    if (character === '[') inCharacterClass = true;
    else if (character === ']') inCharacterClass = false;
    else if (character === '/' && !inCharacterClass) return cursor + 1;
    cursor += 1;
  }

  return index;
}

/**
 * Routes Lit source through the existing highlighters instead of duplicating
 * grammars: JavaScript segments go to `typescriptHighlighter`, HTML template
 * content to `htmlHighlighter`, CSS template content to `cssHighlighter`, and
 * `${...}` expressions back to the TypeScript highlighter.
 *
 * The whole source is scanned as one stream with a frame stack, so template
 * nesting, multiline expressions and multiline tags keep their context instead
 * of being tokenized line by line. Only `${...}`, template backticks and the
 * closing brace of an expression break the stream; everything else stays in the
 * current segment and is highlighted by the matching embedded highlighter.
 */
function tokenizeLit(code: string): CodeLine[] {
  const source = code.replace(/\r\n?/g, '\n');
  const builder = new LitBuilder();
  const frames: LitFrame[] = [
    { kind: 'code', language: 'js', depth: 0, state: 'none', segment: 0 },
  ];
  let index = 0;

  const top = (): LitFrame => frames[frames.length - 1]!;

  const flush = (frame: LitFrame, upTo: number): void => {
    if (upTo <= frame.segment) return;
    const language = frame.kind === 'template' ? frame.language : 'js';
    appendLitSegment(builder, source.slice(frame.segment, upTo), language);
    frame.segment = upTo;
  };

  while (index < source.length) {
    const frame = top();
    const character = source.charAt(index);

    if (frame.kind === 'template') {
      if (character === '`') {
        flush(frame, index);
        builder.push('punctuation', '`');
        frames.pop();
        top().segment = index + 1;
        index += 1;
        continue;
      }
      if (character === '$' && source.charAt(index + 1) === '{') {
        flush(frame, index);
        builder.push('operator', '${');
        frames.push({
          kind: 'expression',
          language: 'js',
          depth: 1,
          state: 'none',
          segment: index + 2,
        });
        index += 2;
        continue;
      }
      if (frame.language !== 'js') {
        if (character === '\\') index += 2;
        else index += 1;
        continue;
      }
    }

    if (frame.state === 'line-comment') {
      if (character === '\n') frame.state = 'none';
      index += 1;
      continue;
    }

    if (frame.state === 'block-comment') {
      if (character === '*' && source.charAt(index + 1) === '/') {
        frame.state = 'none';
        index += 2;
        continue;
      }
      index += 1;
      continue;
    }

    if (frame.state === 'single' || frame.state === 'double') {
      if (character === '\\') {
        index += 2;
        continue;
      }
      if (character === '\n' || character === (frame.state === 'single' ? "'" : '"')) {
        frame.state = 'none';
      }
      index += 1;
      continue;
    }

    if (character === '/' && source.charAt(index + 1) === '/') {
      frame.state = 'line-comment';
      index += 2;
      continue;
    }

    if (character === '/' && source.charAt(index + 1) === '*') {
      frame.state = 'block-comment';
      index += 2;
      continue;
    }

    if (character === "'" || character === '"') {
      frame.state = character === "'" ? 'single' : 'double';
      index += 1;
      continue;
    }

    if (character === '/' && isRegexAllowed(source, index)) {
      const end = skipRegex(source, index);
      if (end > index) {
        index = end;
        continue;
      }
    }

    if (character === '`') {
      const prefix = source.slice(frame.segment, index);
      const match = LIT_TAG.exec(prefix);
      const language: TemplateLanguage = match ? (match[1] as TemplateLanguage) : 'js';
      flush(frame, index);
      builder.push('punctuation', '`');
      frames.push({ kind: 'template', language, depth: 0, state: 'none', segment: index + 1 });
      index += 1;
      continue;
    }

    if (frame.kind === 'expression') {
      if (character === '{') {
        frame.depth += 1;
        index += 1;
        continue;
      }
      if (character === '}') {
        frame.depth -= 1;
        if (frame.depth === 0) {
          flush(frame, index);
          builder.push('operator', '}');
          frames.pop();
          top().segment = index + 1;
          index += 1;
          continue;
        }
      }
    }

    index += 1;
  }

  flush(top(), source.length);
  return builder.lines;
}

/** Lit `html`/`css` template highlighter. */
export const litHighlighter: CodeHighlighter = {
  id: 'lit',
  languages: ['lit'],
  tokenize: tokenizeLit,
};
