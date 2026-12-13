import type { CodeHighlighter, CodeLine } from '../tokens.js';
import { CodeLineBuilder } from './line-builder.js';

const INLINE_SPECIAL = /[\\`*_~[\]!<]/;

function scanInline(builder: CodeLineBuilder, line: string, start = 0): void {
  let index = start;

  while (index < line.length) {
    const character = line.charAt(index);

    if (character === '\\' && index + 1 < line.length) {
      builder.push('plain', line.slice(index, index + 2));
      index += 2;
      continue;
    }

    if (character === '`') {
      const end = line.indexOf('`', index + 1);
      const next = end === -1 ? line.length : end + 1;
      builder.push('string', line.slice(index, next));
      index = next;
      continue;
    }

    if (
      line.startsWith('**', index) ||
      line.startsWith('__', index) ||
      line.startsWith('~~', index)
    ) {
      const marker = line.slice(index, index + 2);
      const end = line.indexOf(marker, index + 2);
      if (end !== -1) {
        builder.push('type', line.slice(index, end + 2));
        index = end + 2;
        continue;
      }
    }

    if (character === '*' || character === '_') {
      const end = line.indexOf(character, index + 1);
      if (end !== -1 && end > index + 1) {
        builder.push('type', line.slice(index, end + 1));
        index = end + 1;
        continue;
      }
    }

    if (character === '!' && line.charAt(index + 1) === '[') {
      const close = line.indexOf('](', index + 2);
      if (close !== -1) {
        const end = line.indexOf(')', close + 2);
        if (end !== -1) {
          builder.push('attribute', line.slice(index + 2, close));
          builder.push('string', line.slice(close + 2, end));
          index = end + 1;
          continue;
        }
      }
    }

    if (character === '[') {
      const close = line.indexOf('](', index + 1);
      if (close !== -1) {
        const end = line.indexOf(')', close + 2);
        if (end !== -1) {
          builder.push('function', line.slice(index, close + 1));
          builder.push('string', line.slice(close + 1, end + 1));
          index = end + 1;
          continue;
        }
      }
    }

    if (character === '<') {
      const end = line.indexOf('>', index + 1);
      if (end !== -1 && /^<[A-Za-z][^>]*>$/.test(line.slice(index, end + 1))) {
        builder.push('string', line.slice(index, end + 1));
        index = end + 1;
        continue;
      }
    }

    const next = line.slice(index + 1).search(INLINE_SPECIAL);
    const end = next === -1 ? line.length : index + 1 + next;
    builder.push('plain', line.slice(index, end));
    index = end;
  }
}

function tokenizeMarkdown(source: string): CodeLine[] {
  const builder = new CodeLineBuilder();
  const lines = source.split('\n');
  let fence: { character: string; length: number } | undefined;

  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) builder.newline();

    const fenceMatch = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (
        fenceMatch?.[1] &&
        fenceMatch[1].charAt(0) === fence.character &&
        fenceMatch[1].length >= fence.length
      ) {
        builder.push('meta', line);
        fence = undefined;
      } else {
        builder.push('plain', line);
      }
      return;
    }

    if (fenceMatch?.[1]) {
      builder.push('meta', fenceMatch[1]);
      builder.push('plain', line.slice(fenceMatch[1].length));
      fence = {
        character: fenceMatch[1].charAt(0),
        length: fenceMatch[1].length,
      };
      return;
    }

    const heading = /^ {0,3}(#{1,6})(\s+)(.*)$/.exec(line);
    if (heading) {
      builder.push('keyword', heading[1]!);
      builder.push('plain', heading[2]!);
      builder.push('type', heading[3]!);
      return;
    }

    if (/^ {0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/.test(line)) {
      builder.push('meta', line);
      return;
    }

    if (/^ {0,3}>/.test(line)) {
      const marker = line.indexOf('>');
      builder.push('plain', line.slice(0, marker));
      builder.push('punctuation', '>');
      scanInline(builder, line, marker + 1);
      return;
    }

    const list = /^(\s*)([-+*]|\d+[.)])(\s+)/.exec(line);
    if (list) {
      builder.push('plain', list[1]!);
      builder.push('punctuation', list[2]!);
      builder.push('plain', list[3]!);
      scanInline(builder, line, list[0].length);
      return;
    }

    scanInline(builder, line);
  });

  return builder.lines;
}

/** Markdown highlighter. */
export const markdownHighlighter: CodeHighlighter = {
  id: 'markdown',
  languages: ['markdown'],
  tokenize: (code) => tokenizeMarkdown(code.replace(/\r\n?/g, '\n')),
};
