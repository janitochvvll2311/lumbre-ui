import type { CodeHighlighter, CodeLine } from '../tokens.js';
import { createCodeHighlighter, type CodeHighlighterDefinition } from './tokenizer.js';
import { CodeLineBuilder } from './line-builder.js';

const BOOLEANS = new Set(['true', 'false', 'True', 'False', 'TRUE', 'FALSE']);
const NULLS = new Set(['null', 'Null', 'NULL', 'nil', '~']);
const NUMBER =
  /^(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)$/;
const DATE = /^\d{4}-\d{2}-\d{2}(?:[Tt ]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?)?$/;

function isSpace(character: string): boolean {
  return character === ' ' || character === '\t';
}

function scanQuoted(line: string, index: number, quote: string, escape: boolean): number {
  let cursor = index + 1;
  while (cursor < line.length) {
    const character = line.charAt(cursor);
    if (escape && character === '\\') {
      cursor += 2;
      continue;
    }
    if (character === quote) return cursor + 1;
    cursor += 1;
  }
  return cursor;
}

function scanWord(line: string, index: number): number {
  let cursor = index;
  while (cursor < line.length && !/\s/.test(line.charAt(cursor))) cursor += 1;
  return cursor;
}

function pushValue(builder: CodeLineBuilder, word: string): void {
  if (BOOLEANS.has(word) || NULLS.has(word)) builder.push('constant', word);
  else if (NUMBER.test(word) || DATE.test(word)) builder.push('number', word);
  else builder.push('plain', word);
}

function tokenizeYaml(source: string): CodeLine[] {
  const builder = new CodeLineBuilder();
  const lines = source.split('\n');
  let blockIndent = -1;

  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) builder.newline();

    const indent = /^ */.exec(line)?.[0].length ?? 0;
    if (blockIndent >= 0) {
      if (line.trim() === '' || indent > blockIndent) {
        builder.push('string', line);
        return;
      }
      blockIndent = -1;
    }

    let index = 0;
    if (indent > 0) {
      builder.push('plain', line.slice(0, indent));
      index = indent;
    }

    if (line.charAt(index) === '#') {
      builder.push('comment', line.slice(index));
      return;
    }

    if (
      line.charAt(index) === '-' &&
      (index + 1 === line.length || isSpace(line.charAt(index + 1)))
    ) {
      builder.push('punctuation', '-');
      index += 1;
      while (index < line.length && isSpace(line.charAt(index))) {
        builder.push('plain', line.charAt(index));
        index += 1;
      }
    }

    const keyStart = index;
    let keyEnd = -1;
    let quote = '';
    for (let cursor = index; cursor < line.length; cursor += 1) {
      const character = line.charAt(cursor);
      if (quote) {
        if (character === quote) quote = '';
        continue;
      }
      if (character === '"' || character === "'") {
        quote = character;
        continue;
      }
      if (character === ':' && (cursor + 1 === line.length || isSpace(line.charAt(cursor + 1)))) {
        keyEnd = cursor;
        break;
      }
      if (character === '#' && (cursor === 0 || isSpace(line.charAt(cursor - 1)))) break;
    }

    if (keyEnd >= 0) {
      builder.push('property', line.slice(keyStart, keyEnd));
      builder.push('punctuation', ':');
      index = keyEnd + 1;
    }

    while (index < line.length) {
      const character = line.charAt(index);
      if (isSpace(character)) {
        const start = index;
        while (index < line.length && isSpace(line.charAt(index))) index += 1;
        builder.push('plain', line.slice(start, index));
        continue;
      }
      if (character === '#') {
        builder.push('comment', line.slice(index));
        break;
      }
      if (character === '"' || character === "'") {
        const end = scanQuoted(line, index, character, character === '"');
        builder.push('string', line.slice(index, end));
        index = end;
        continue;
      }
      if (character === '&' || character === '*') {
        const end = scanWord(line, index + 1);
        builder.push('variable', line.slice(index, end));
        index = end;
        continue;
      }
      if (character === '!') {
        const end = scanWord(line, index + 1);
        builder.push('meta', line.slice(index, end));
        index = end;
        continue;
      }
      if (character === '|' || character === '>') {
        let end = index + 1;
        while (
          end < line.length &&
          (line.charAt(end) === '+' || line.charAt(end) === '-' || /\d/.test(line.charAt(end)))
        ) {
          end += 1;
        }
        builder.push('meta', line.slice(index, end));
        const rest = line.slice(end).trim();
        if (rest === '' || rest.startsWith('#')) blockIndent = indent;
        index = end;
        continue;
      }
      const end = scanWord(line, index);
      pushValue(builder, line.slice(index, end));
      index = end;
    }
  });

  return builder.lines;
}

function tokenizeToml(source: string): CodeLine[] {
  const builder = new CodeLineBuilder();
  const lines = source.split('\n');

  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) builder.newline();
    let index = 0;

    while (index < line.length && isSpace(line.charAt(index))) {
      builder.push('plain', line.charAt(index));
      index += 1;
    }

    if (line.charAt(index) === '#') {
      builder.push('comment', line.slice(index));
      return;
    }

    if (line.charAt(index) === '[') {
      const end = line.indexOf(']', index + 1);
      if (end !== -1) {
        builder.push('punctuation', '[');
        const name = line.slice(index + 1, end);
        let cursor = 0;
        while (cursor < name.length) {
          if (name.charAt(cursor) === '.') {
            builder.push('punctuation', '.');
            cursor += 1;
          } else {
            let next = cursor;
            while (next < name.length && name.charAt(next) !== '.') next += 1;
            builder.push('property', name.slice(cursor, next));
            cursor = next;
          }
        }
        builder.push('punctuation', ']');
        index = end + 1;
      }
    } else {
      let keyEnd = -1;
      let quote = '';
      for (let cursor = index; cursor < line.length; cursor += 1) {
        const character = line.charAt(cursor);
        if (quote) {
          if (character === '\\' && quote === '"') cursor += 1;
          else if (character === quote) quote = '';
          continue;
        }
        if (character === '"' || character === "'") quote = character;
        else if (character === '=') {
          keyEnd = cursor;
          break;
        }
      }
      if (keyEnd >= 0) {
        builder.push('property', line.slice(index, keyEnd).trimEnd());
        const gap = line.slice(index, keyEnd).length - line.slice(index, keyEnd).trimEnd().length;
        if (gap > 0) builder.push('plain', ' '.repeat(gap));
        builder.push('operator', '=');
        index = keyEnd + 1;
      }
    }

    while (index < line.length) {
      const character = line.charAt(index);
      if (isSpace(character)) {
        const start = index;
        while (index < line.length && isSpace(line.charAt(index))) index += 1;
        builder.push('plain', line.slice(start, index));
        continue;
      }
      if (character === '#') {
        builder.push('comment', line.slice(index));
        break;
      }
      if (character === '"' || character === "'") {
        const triple = line.startsWith(character.repeat(3), index);
        if (triple) {
          const close = character.repeat(3);
          const end = line.indexOf(close, index + 3);
          const next = end === -1 ? line.length : end + 3;
          builder.push('string', line.slice(index, next));
          index = next;
        } else {
          const end = scanQuoted(line, index, character, character === '"');
          builder.push('string', line.slice(index, end));
          index = end;
        }
        continue;
      }
      if ('[]{},'.includes(character)) {
        builder.push('punctuation', character);
        index += 1;
        continue;
      }
      const end = scanWord(line, index);
      pushValue(builder, line.slice(index, end));
      index = end;
    }
  });

  return builder.lines;
}

function tokenizeIni(source: string): CodeLine[] {
  const builder = new CodeLineBuilder();
  const lines = source.split('\n');

  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) builder.newline();
    let index = 0;
    while (index < line.length && isSpace(line.charAt(index))) {
      builder.push('plain', line.charAt(index));
      index += 1;
    }
    if (line.charAt(index) === ';' || line.charAt(index) === '#') {
      builder.push('comment', line.slice(index));
      return;
    }
    if (line.charAt(index) === '[') {
      const end = line.indexOf(']', index + 1);
      const next = end === -1 ? line.length : end + 1;
      builder.push('tag', line.slice(index, next));
      index = next;
    } else {
      const match = /^([^=:]+)([=:])(.*)$/.exec(line.slice(index));
      if (match?.[1] !== undefined && match[2] && match[3] !== undefined) {
        builder.push('property', match[1].trimEnd());
        const gap = match[1].length - match[1].trimEnd().length;
        if (gap > 0) builder.push('plain', ' '.repeat(gap));
        builder.push('operator', match[2]);
        builder.push('plain', match[3]);
        return;
      }
    }
    if (index < line.length) builder.push('plain', line.slice(index));
  });

  return builder.lines;
}

function tokenizeHttp(source: string): CodeLine[] {
  const builder = new CodeLineBuilder();
  const lines = source.split('\n');
  let body = false;

  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) builder.newline();
    if (!line.trim()) {
      if (lineIndex > 0) body = true;
      builder.push('plain', line);
      return;
    }
    if (body) {
      builder.push('plain', line);
      return;
    }
    if (line.startsWith('#')) {
      builder.push('comment', line);
      return;
    }
    if (line.startsWith('HTTP/')) {
      const match = /^(HTTP\/[\d.]+)\s+(\d{3})\s*(.*)$/.exec(line);
      if (match) {
        builder.push('constant', match[1]!);
        builder.push('plain', ' ');
        builder.push('number', match[2]!);
        builder.push('plain', ' ');
        builder.push('plain', match[3] ?? '');
        return;
      }
    }
    if (!body && lineIndex === 0) {
      const parts = line.split(/\s+/);
      if (parts.length >= 2) {
        builder.push('keyword', parts[0]!);
        builder.push('plain', ' ');
        builder.push('string', parts[1]!);
        if (parts.length > 2) {
          builder.push('plain', ' ');
          builder.push('constant', parts.slice(2).join(' '));
        }
        return;
      }
    }
    const colon = line.indexOf(':');
    if (colon > 0) {
      builder.push('property', line.slice(0, colon));
      builder.push('punctuation', ':');
      builder.push('plain', line.slice(colon + 1));
      return;
    }
    builder.push('plain', line);
  });

  return builder.lines;
}

function tokenizeMakefile(source: string): CodeLine[] {
  const builder = new CodeLineBuilder();
  const lines = source.split('\n');

  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) builder.newline();
    if (line.startsWith('\t')) {
      builder.push('punctuation', '\t');
      let index = 1;
      while (index < line.length) {
        const character = line.charAt(index);
        if (isSpace(character)) {
          const start = index;
          while (index < line.length && isSpace(line.charAt(index))) index += 1;
          builder.push('plain', line.slice(start, index));
          continue;
        }
        if (character === '#' && (index === 0 || isSpace(line.charAt(index - 1)))) {
          builder.push('comment', line.slice(index));
          break;
        }
        if (
          character === '$' &&
          (line.charAt(index + 1) === '(' || line.charAt(index + 1) === '{')
        ) {
          const close = line.charAt(index + 1) === '(' ? ')' : '}';
          const end = line.indexOf(close, index + 2);
          const next = end === -1 ? line.length : end + 1;
          builder.push('variable', line.slice(index, next));
          index = next;
          continue;
        }
        if (character === '@' || character === '-') {
          builder.push('operator', character);
          index += 1;
          continue;
        }
        const end = scanWord(line, index);
        builder.push('plain', line.slice(index, end));
        index = end;
      }
      return;
    }

    const comment = line.indexOf('#');
    const content = comment === -1 ? line : line.slice(0, comment);
    const assignment = /^(\s*)([A-Za-z_][\w.-]*)(\s*)([:+?]?=)(.*)$/.exec(content);
    if (assignment) {
      builder.push('plain', assignment[1]!);
      builder.push('variable', assignment[2]!);
      builder.push('plain', assignment[3]!);
      builder.push('operator', assignment[4]!);
      builder.push('plain', assignment[5]!);
    } else {
      const target = /^(\s*)([^\s:#][^:]*)(:)(.*)$/.exec(content);
      if (target) {
        builder.push('plain', target[1]!);
        builder.push('tag', target[2]!.trimEnd());
        builder.push('punctuation', ':');
        builder.push('plain', target[4]!);
      } else {
        builder.push('plain', content);
      }
    }
    if (comment !== -1) builder.push('comment', line.slice(comment));
  });

  return builder.lines;
}

function tokenizeDockerfile(source: string): CodeLine[] {
  const builder = new CodeLineBuilder();
  const lines = source.split('\n');

  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) builder.newline();
    let index = 0;
    while (index < line.length && isSpace(line.charAt(index))) {
      builder.push('plain', line.charAt(index));
      index += 1;
    }
    if (line.charAt(index) === '#') {
      builder.push('comment', line.slice(index));
      return;
    }
    const instruction = /^[A-Za-z]+/.exec(line.slice(index))?.[0];
    if (instruction) {
      builder.push('keyword', instruction);
      index += instruction.length;
    }
    while (index < line.length) {
      const character = line.charAt(index);
      if (isSpace(character)) {
        const start = index;
        while (index < line.length && isSpace(line.charAt(index))) index += 1;
        builder.push('plain', line.slice(start, index));
        continue;
      }
      if (character === '#' && (index === 0 || isSpace(line.charAt(index - 1)))) {
        builder.push('comment', line.slice(index));
        break;
      }
      if (character === '$') {
        if (line.charAt(index + 1) === '{') {
          const end = line.indexOf('}', index + 2);
          const next = end === -1 ? line.length : end + 1;
          builder.push('variable', line.slice(index, next));
          index = next;
          continue;
        }
        const end = scanWord(line, index + 1);
        builder.push('variable', line.slice(index, end));
        index = end;
        continue;
      }
      if (character === '"' || character === "'") {
        const end = scanQuoted(line, index, character, character === '"');
        builder.push('string', line.slice(index, end));
        index = end;
        continue;
      }
      if (character === '\\') {
        builder.push('operator', character);
        index += 1;
        continue;
      }
      const end = scanWord(line, index);
      builder.push('plain', line.slice(index, end));
      index = end;
    }
  });

  return builder.lines;
}

function graphqlDefinition(): CodeHighlighterDefinition {
  return {
    id: 'graphql',
    languages: ['graphql'],
    keywords: [
      'query',
      'mutation',
      'subscription',
      'fragment',
      'on',
      'type',
      'interface',
      'union',
      'enum',
      'input',
      'scalar',
      'schema',
      'extend',
      'implements',
      'directive',
      'repeatable',
      'true',
      'false',
      'null',
    ],
    types: ['ID', 'Int', 'Float', 'String', 'Boolean'],
    constants: ['true', 'false', 'null'],
    stringRules: [{ open: '"""', close: '"""', multiline: true, escape: true }],
    strings: ['"'],
    lineComments: ['#'],
    lineCommentBoundary: true,
    decorators: true,
    variables: true,
    blockScopedProperties: true,
    functions: false,
  };
}

/** YAML highlighter. */
export const yamlHighlighter: CodeHighlighter = {
  id: 'yaml',
  languages: ['yaml'],
  tokenize: (code) => tokenizeYaml(code.replace(/\r\n?/g, '\n')),
};

/** TOML highlighter. */
export const tomlHighlighter: CodeHighlighter = {
  id: 'toml',
  languages: ['toml'],
  tokenize: (code) => tokenizeToml(code.replace(/\r\n?/g, '\n')),
};

/** INI highlighter. */
export const iniHighlighter: CodeHighlighter = {
  id: 'ini',
  languages: ['ini'],
  tokenize: (code) => tokenizeIni(code.replace(/\r\n?/g, '\n')),
};

/** HTTP message highlighter. */
export const httpHighlighter: CodeHighlighter = {
  id: 'http',
  languages: ['http'],
  tokenize: (code) => tokenizeHttp(code.replace(/\r\n?/g, '\n')),
};

/** Makefile highlighter. */
export const makefileHighlighter: CodeHighlighter = {
  id: 'makefile',
  languages: ['makefile'],
  tokenize: (code) => tokenizeMakefile(code.replace(/\r\n?/g, '\n')),
};

/** Dockerfile highlighter. */
export const dockerfileHighlighter: CodeHighlighter = {
  id: 'dockerfile',
  languages: ['dockerfile'],
  tokenize: (code) => tokenizeDockerfile(code.replace(/\r\n?/g, '\n')),
};

/** GraphQL highlighter. */
export const graphqlHighlighter: CodeHighlighter = createCodeHighlighter(graphqlDefinition());

/** All structured highlighters. */
export const structuredHighlighters: readonly CodeHighlighter[] = [
  yamlHighlighter,
  tomlHighlighter,
  iniHighlighter,
  httpHighlighter,
  makefileHighlighter,
  dockerfileHighlighter,
  graphqlHighlighter,
];
