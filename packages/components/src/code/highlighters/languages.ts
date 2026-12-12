import type { CodeHighlighter, CodeLine, CodeToken } from '../tokens.js';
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
  multilineStrings: true,
  lineComments: ['//'],
  blockComment: ['/*', '*/'],
  functions: true,
  properties: true,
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
};

const html: CodeHighlighterDefinition = {
  id: 'html',
  languages: ['html', 'vue', 'astro'],
  markup: true,
  strings: ['"', "'"],
};

const xml: CodeHighlighterDefinition = {
  id: 'xml',
  languages: ['xml'],
  markup: true,
  strings: ['"', "'"],
};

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
/** HTML highlighter. */
export const htmlHighlighter: CodeHighlighter = createCodeHighlighter(html);
/** XML highlighter. */
export const xmlHighlighter: CodeHighlighter = createCodeHighlighter(xml);
/** Shell highlighter. */
export const shellHighlighter: CodeHighlighter = createCodeHighlighter(shell);
/** SQL highlighter. */
export const sqlHighlighter: CodeHighlighter = createCodeHighlighter(sql);
/** Diff and patch highlighter. */
export const diffHighlighter: CodeHighlighter = createCodeHighlighter(diff);

const LIT_TAG = /(?:^|[^\w$])(html|css)\s*$/;

function tokenizeLine(highlighter: CodeHighlighter, text: string, language: string): CodeToken[] {
  if (!text) return [];
  const tokens = highlighter.tokenize(text, language)[0] ?? [];
  return tokens.length > 0 ? tokens : [{ type: 'plain', value: text }];
}

function findBacktick(text: string): number {
  for (let index = 0; index < text.length; index += 1) {
    if (text.charAt(index) !== '`') continue;
    let backslashes = 0;
    for (let cursor = index - 1; cursor >= 0 && text.charAt(cursor) === '\\'; cursor -= 1) {
      backslashes += 1;
    }
    if (backslashes % 2 === 0) return index;
  }
  return -1;
}

const EMBEDDED_HIGHLIGHTERS = {
  html: htmlHighlighter,
  css: cssHighlighter,
} as const;

function tokenizeEmbedded(text: string, language: 'html' | 'css'): CodeToken[] {
  const highlighter = EMBEDDED_HIGHLIGHTERS[language];
  const tokens: CodeToken[] = [];
  let index = 0;

  while (index < text.length) {
    const expression = text.indexOf('${', index);
    if (expression === -1) {
      tokens.push(...tokenizeLine(highlighter, text.slice(index), language));
      break;
    }
    if (expression > index) {
      tokens.push(...tokenizeLine(highlighter, text.slice(index, expression), language));
    }

    let depth = 0;
    let end = expression + 1;
    for (; end < text.length; end += 1) {
      const character = text.charAt(end);
      if (character === '{') depth += 1;
      else if (character === '}') {
        depth -= 1;
        if (depth === 0) break;
      }
    }

    if (end >= text.length) {
      tokens.push(...tokenizeLine(highlighter, text.slice(expression), language));
      break;
    }

    tokens.push({ type: 'operator', value: '${' });
    if (end > expression + 2) {
      tokens.push(
        ...tokenizeLine(typescriptHighlighter, text.slice(expression + 2, end), 'typescript'),
      );
    }
    tokens.push({ type: 'operator', value: '}' });
    index = end + 1;
  }

  return tokens;
}

/**
 * Routes Lit source through the existing highlighters instead of duplicating
 * grammars: JavaScript segments go to `typescriptHighlighter`, HTML template
 * content to `htmlHighlighter`, CSS template content to `cssHighlighter`, and
 * `${...}` expressions back to the TypeScript highlighter.
 */
function tokenizeLit(code: string): CodeLine[] {
  let mode: 'js' | 'html' | 'css' = 'js';

  return code.split('\n').map((line) => {
    const tokens: CodeToken[] = [];
    let rest = line;

    while (rest.length > 0) {
      if (mode === 'js') {
        const tick = findBacktick(rest);
        if (tick === -1) {
          tokens.push(...tokenizeLine(typescriptHighlighter, rest, 'typescript'));
          break;
        }

        const prefix = rest.slice(0, tick);
        const match = LIT_TAG.exec(prefix);
        tokens.push(...tokenizeLine(typescriptHighlighter, prefix, 'typescript'));
        tokens.push({ type: 'punctuation', value: '`' });
        rest = rest.slice(tick + 1);

        if (!match) {
          tokens.push(...tokenizeLine(typescriptHighlighter, rest, 'typescript'));
          break;
        }

        mode = match[1] as 'html' | 'css';
        continue;
      }

      const close = findBacktick(rest);
      const content = close === -1 ? rest : rest.slice(0, close);
      tokens.push(...tokenizeEmbedded(content, mode));
      if (close === -1) {
        break;
      }

      tokens.push({ type: 'punctuation', value: '`' });
      rest = rest.slice(close + 1);
      mode = 'js';
    }

    return tokens;
  });
}

/** Lit `html`/`css` template highlighter. */
export const litHighlighter: CodeHighlighter = {
  id: 'lit',
  languages: ['lit'],
  tokenize: tokenizeLit,
};
