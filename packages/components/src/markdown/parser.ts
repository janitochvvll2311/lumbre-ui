import type { MarkdownBlock, MarkdownInline, MarkdownParser } from './ast.js';

const BASIC_ENTITIES: Record<string, string> = {
  amp: '&',
  apos: "'",
  copy: '©',
  divide: '÷',
  gt: '>',
  hellip: '…',
  laquo: '«',
  lt: '<',
  mdash: '—',
  nbsp: '\u00a0',
  ndash: '–',
  quot: '"',
  raquo: '»',
  reg: '®',
  times: '×',
  trade: '™',
};

interface FenceMatch {
  indent: number;
  char: string;
  length: number;
  info: string;
}

interface HeadingMatch {
  depth: 1 | 2 | 3 | 4 | 5 | 6;
  content: string;
}

interface ListMarker {
  indent: number;
  ordered: boolean;
  start: number;
  content: string;
  contentIndent: number;
}

function normalize(source: string): string {
  return source.replace(/\r\n?/g, '\n').replace(/\t/g, '    ');
}

function isBlank(line: string): boolean {
  return line.trim() === '';
}

function indentOf(line: string): number {
  return /^ */.exec(line)?.[0].length ?? 0;
}

function stripIndent(line: string, count: number): string {
  return line.slice(Math.min(count, indentOf(line)));
}

function stripUpToThree(line: string): string {
  return line.replace(/^ {0,3}/, '');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchFence(line: string): FenceMatch | null {
  const match = /^( {0,3})(`{3,}|~{3,})(.*)$/.exec(line);
  if (!match) return null;

  return {
    indent: match[1]?.length ?? 0,
    char: match[2]?.[0] ?? '`',
    length: match[2]?.length ?? 3,
    info: (match[3] ?? '').trim(),
  };
}

function matchHeading(line: string): HeadingMatch | null {
  const match = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?[ \t]*$/.exec(line);
  if (!match) return null;

  const content = (match[2] ?? '').replace(/[ \t]+#+[ \t]*$/, '').trimEnd();
  return {
    depth: (match[1]?.length ?? 1) as 1 | 2 | 3 | 4 | 5 | 6,
    content,
  };
}

function isThematicBreak(line: string): boolean {
  return /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/.test(line);
}

function isBlockquote(line: string): boolean {
  return /^ {0,3}>/.test(line);
}

function matchListMarker(line: string): ListMarker | null {
  const match = /^( {0,3})([-+*]|\d{1,9}[.)])([ \t]+)(.*)$/.exec(line);
  if (!match) return null;

  const indent = match[1]?.length ?? 0;
  const marker = match[2] ?? '';
  const spacing = match[3] ?? ' ';
  const content = match[4] ?? '';
  const ordered = /^\d/.test(marker);

  return {
    indent,
    ordered,
    start: ordered ? Number.parseInt(marker, 10) || 1 : 1,
    content,
    contentIndent: indent + marker.length + spacing.length,
  };
}

function startsBlock(line: string): boolean {
  return Boolean(
    matchFence(line) ||
    matchHeading(line) ||
    isThematicBreak(line) ||
    isBlockquote(line) ||
    matchListMarker(line),
  );
}

function nextNonBlank(lines: readonly string[], index: number): number {
  for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
    if (!isBlank(lines[cursor] ?? '')) return cursor;
  }
  return -1;
}

function parseFence(
  lines: readonly string[],
  index: number,
  opening: FenceMatch,
): { block: MarkdownBlock; next: number } {
  const closing = new RegExp(`^ {0,3}${escapeRegExp(opening.char)}{${opening.length},}\\s*$`);
  const content: string[] = [];
  let cursor = index + 1;

  while (cursor < lines.length) {
    const line = lines[cursor] ?? '';
    if (closing.test(line)) break;
    content.push(opening.indent ? stripIndent(line, opening.indent) : line);
    cursor += 1;
  }

  const info = opening.info.split(/\s+/)[0] ?? '';
  const language = info.replace(/^\{?\.?/, '').replace(/\}$/, '');

  return {
    block: { type: 'code', language, value: content.join('\n') },
    next: cursor < lines.length ? cursor + 1 : cursor,
  };
}

function parseBlockquote(
  lines: readonly string[],
  index: number,
): { block: MarkdownBlock; next: number } {
  const inner: string[] = [];
  let cursor = index;

  while (cursor < lines.length && isBlockquote(lines[cursor] ?? '')) {
    inner.push((lines[cursor] ?? '').replace(/^ {0,3}> ?/, ''));
    cursor += 1;
  }

  return {
    block: { type: 'blockquote', children: parseBlocks(inner) },
    next: cursor,
  };
}

function parseList(
  lines: readonly string[],
  index: number,
): { block: MarkdownBlock; next: number } {
  const first = matchListMarker(lines[index] ?? '');
  if (!first) {
    return {
      block: { type: 'list', ordered: false, start: 1, tight: true, items: [] },
      next: index + 1,
    };
  }

  const items: MarkdownBlock[][] = [];
  let loose = false;
  let cursor = index;

  while (cursor < lines.length) {
    const marker = matchListMarker(lines[cursor] ?? '');
    if (!marker || marker.ordered !== first.ordered) break;

    const contentIndent = marker.contentIndent;
    const itemLines = [marker.content];
    cursor += 1;

    while (cursor < lines.length) {
      const line = lines[cursor] ?? '';

      if (isBlank(line)) {
        const next = nextNonBlank(lines, cursor);

        if (next === -1) {
          cursor = lines.length;
          break;
        }

        const nextLine = lines[next] ?? '';
        const nextMarker = matchListMarker(nextLine);

        if (nextMarker && nextMarker.indent < contentIndent) {
          if (nextMarker.ordered === first.ordered) loose = true;
          cursor = next;
          break;
        }

        if (indentOf(nextLine) >= contentIndent) {
          loose = true;
          itemLines.push('');
          cursor += 1;
          continue;
        }

        cursor = next;
        break;
      }

      const nextMarker = matchListMarker(line);
      if (nextMarker && nextMarker.indent < contentIndent) break;

      if (indentOf(line) >= contentIndent) {
        itemLines.push(stripIndent(line, contentIndent));
        cursor += 1;
        continue;
      }

      break;
    }

    while (itemLines.length > 0 && isBlank(itemLines[itemLines.length - 1] ?? '')) {
      itemLines.pop();
    }

    if (itemLines.some(isBlank)) loose = true;
    items.push(parseBlocks(itemLines));

    const nextMarker = cursor < lines.length ? matchListMarker(lines[cursor] ?? '') : null;
    if (!nextMarker || nextMarker.ordered !== first.ordered) break;
  }

  return {
    block: {
      type: 'list',
      ordered: first.ordered,
      start: first.start,
      tight: !loose,
      items,
    },
    next: cursor,
  };
}

function parseBlocks(lines: readonly string[]): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? '';

    if (isBlank(line)) {
      index += 1;
      continue;
    }

    const fence = matchFence(line);
    if (fence) {
      const parsed = parseFence(lines, index, fence);
      blocks.push(parsed.block);
      index = parsed.next;
      continue;
    }

    const heading = matchHeading(line);
    if (heading) {
      blocks.push({
        type: 'heading',
        depth: heading.depth,
        children: parseInline(heading.content),
      });
      index += 1;
      continue;
    }

    if (isThematicBreak(line)) {
      blocks.push({ type: 'thematicBreak' });
      index += 1;
      continue;
    }

    if (isBlockquote(line)) {
      const parsed = parseBlockquote(lines, index);
      blocks.push(parsed.block);
      index = parsed.next;
      continue;
    }

    if (matchListMarker(line)) {
      const parsed = parseList(lines, index);
      blocks.push(parsed.block);
      index = parsed.next;
      continue;
    }

    const paragraphLines: string[] = [];
    while (index < lines.length) {
      const current = lines[index] ?? '';
      if (isBlank(current) || (paragraphLines.length > 0 && startsBlock(current))) break;
      paragraphLines.push(stripUpToThree(current));
      index += 1;
    }

    if (paragraphLines.length > 0) {
      blocks.push({
        type: 'paragraph',
        children: parseInline(paragraphLines.join('\n')),
      });
    }
  }

  return blocks;
}

function isEscaped(source: string, index: number): boolean {
  let backslashes = 0;
  for (let cursor = index - 1; cursor >= 0 && source[cursor] === '\\'; cursor -= 1) {
    backslashes += 1;
  }
  return backslashes % 2 === 1;
}

function decodeEntity(name: string): string | null {
  if (name.startsWith('#x') || name.startsWith('#X')) {
    const code = Number.parseInt(name.slice(2), 16);
    return validCodePoint(code);
  }
  if (name.startsWith('#')) {
    const code = Number.parseInt(name.slice(1), 10);
    return validCodePoint(code);
  }
  return BASIC_ENTITIES[name] ?? null;
}

function validCodePoint(code: number): string | null {
  if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return null;
  if (code >= 0xd800 && code <= 0xdfff) return null;
  return String.fromCodePoint(code);
}

function unescapeText(value: string): string {
  return value.replace(/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g, '$1').replace(/\n/g, ' ');
}

function findClosingBracket(source: string, start: number): number {
  let depth = 0;

  for (let index = start; index < source.length; index += 1) {
    if (isEscaped(source, index)) continue;
    if (source[index] === '[') depth += 1;
    else if (source[index] === ']') {
      if (depth === 0) return index;
      depth -= 1;
    }
  }

  return -1;
}

function findClosingParen(source: string, start: number): number {
  let depth = 0;
  let quote = '';

  for (let index = start; index < source.length; index += 1) {
    const char = source[index] ?? '';
    if (isEscaped(source, index)) continue;

    if (quote) {
      if (char === quote) quote = '';
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }

    if (char === '(') depth += 1;
    else if (char === ')') {
      if (depth === 0) return index;
      depth -= 1;
    }
  }

  return -1;
}

function parseDestination(inside: string): { destination: string; title: string } | null {
  let rest = inside.trim();
  let destination: string;

  if (!rest) return { destination: '', title: '' };

  if (rest.startsWith('<')) {
    const end = rest.indexOf('>');
    if (end === -1) return null;
    destination = rest.slice(1, end);
    rest = rest.slice(end + 1).trim();
  } else {
    const match = /^(\S+)(?:\s+([\s\S]*))?$/.exec(rest);
    if (!match) return null;
    destination = match[1] ?? '';
    rest = (match[2] ?? '').trim();
  }

  let title = '';
  if (rest) {
    const first = rest[0];
    const last = rest[rest.length - 1];
    const quoted =
      (first === '"' && last === '"') ||
      (first === "'" && last === "'") ||
      (first === '(' && last === ')');
    if (!quoted) return null;
    title = rest.slice(1, -1);
  }

  return {
    destination: unescapeText(destination),
    title: unescapeText(title),
  };
}

function parseLinkAt(
  source: string,
  index: number,
  image: boolean,
): { node: MarkdownInline; end: number } | null {
  const labelStart = index + (image ? 2 : 1);
  const labelEnd = findClosingBracket(source, labelStart);
  if (labelEnd === -1 || source[labelEnd + 1] !== '(') return null;

  const destinationEnd = findClosingParen(source, labelEnd + 2);
  if (destinationEnd === -1) return null;

  const destination = parseDestination(source.slice(labelEnd + 2, destinationEnd));
  if (!destination) return null;

  const label = source.slice(labelStart, labelEnd);
  const end = destinationEnd + 1;

  if (image) {
    return {
      node: {
        type: 'image',
        destination: destination.destination,
        title: destination.title,
        alt: unescapeText(label),
      },
      end,
    };
  }

  return {
    node: {
      type: 'link',
      destination: destination.destination,
      title: destination.title,
      children: parseInline(label),
    },
    end,
  };
}

function findDelimiter(source: string, start: number, delimiter: string): number {
  let index = start;

  while (index <= source.length - delimiter.length) {
    if (source.startsWith(delimiter, index) && !isEscaped(source, index)) {
      if (delimiter.length === 1) {
        const before = source[index - 1];
        const after = source[index + 1];
        if (before === delimiter || after === delimiter) {
          index += 1;
          continue;
        }
      }
      return index;
    }
    index += 1;
  }

  return -1;
}

function parseEmphasisAt(
  source: string,
  index: number,
): { node: MarkdownInline; end: number } | null {
  const triple = source.startsWith('***', index) || source.startsWith('___', index);
  const double = !triple && (source.startsWith('**', index) || source.startsWith('__', index));
  const delimiter = triple
    ? source.slice(index, index + 3)
    : double
      ? source.slice(index, index + 2)
      : (source[index] ?? '');

  if (!delimiter) return null;

  const close = findDelimiter(source, index + delimiter.length, delimiter);
  if (close === -1) return null;

  const children = parseInline(source.slice(index + delimiter.length, close));
  let node: MarkdownInline;

  if (triple) {
    node = { type: 'emph', children: [{ type: 'strong', children }] };
  } else if (double) {
    node = { type: 'strong', children };
  } else {
    node = { type: 'emph', children };
  }

  return { node, end: close + delimiter.length };
}

function parseAutolink(
  source: string,
  index: number,
): { node: MarkdownInline; end: number } | null {
  const rest = source.slice(index);
  const url = /^<([a-zA-Z][a-zA-Z0-9+.-]{1,31}:[^<>\s]*)>/.exec(rest);
  if (url) {
    const destination = url[1] ?? '';
    return {
      node: {
        type: 'link',
        destination,
        title: '',
        children: [{ type: 'text', value: destination }],
      },
      end: index + url[0].length,
    };
  }

  const email = /^<([^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)>/.exec(rest);
  if (email) {
    const address = email[1] ?? '';
    return {
      node: {
        type: 'link',
        destination: `mailto:${address}`,
        title: '',
        children: [{ type: 'text', value: address }],
      },
      end: index + email[0].length,
    };
  }

  return null;
}

function parseInline(source: string): MarkdownInline[] {
  const nodes: MarkdownInline[] = [];
  let text = '';
  let index = 0;

  const flush = (): void => {
    if (text) {
      nodes.push({ type: 'text', value: text });
      text = '';
    }
  };

  const push = (node: MarkdownInline): void => {
    flush();
    nodes.push(node);
  };

  while (index < source.length) {
    const char = source[index] ?? '';

    if (char === '\\') {
      const next = source[index + 1];
      if (next === '\n') {
        flush();
        nodes.push({ type: 'hardbreak' });
        index += 2;
        continue;
      }
      if (next && /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/.test(next)) {
        text += next;
        index += 2;
        continue;
      }
      text += '\\';
      index += 1;
      continue;
    }

    if (char === '`') {
      const run = /^`+/.exec(source.slice(index))?.[0] ?? '`';
      const contentStart = index + run.length;
      const contentEnd = source.indexOf(run, contentStart);

      if (contentEnd === -1) {
        text += run;
        index += run.length;
        continue;
      }

      let value = source.slice(contentStart, contentEnd).replace(/\n/g, ' ');
      if (value.startsWith(' ') && value.endsWith(' ') && value.trim() !== '') {
        value = value.slice(1, -1);
      }
      push({ type: 'code', value });
      index = contentEnd + run.length;
      continue;
    }

    if (char === '\n') {
      const spaces = / +$/.exec(text)?.[0].length ?? 0;
      if (spaces >= 2) {
        text = text.slice(0, -spaces);
        flush();
        nodes.push({ type: 'hardbreak' });
      } else {
        text = text.replace(/ +$/, '');
        flush();
        nodes.push({ type: 'softbreak' });
      }
      index += 1;
      continue;
    }

    if (char === '&') {
      const entity = /^&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);/.exec(source.slice(index));
      if (entity) {
        const decoded = decodeEntity(entity[1] ?? '');
        if (decoded !== null) {
          text += decoded;
          index += entity[0].length;
          continue;
        }
      }
      text += '&';
      index += 1;
      continue;
    }

    if (char === '<') {
      const autolink = parseAutolink(source, index);
      if (autolink) {
        push(autolink.node);
        index = autolink.end;
        continue;
      }
      text += '<';
      index += 1;
      continue;
    }

    if (char === '!' && source[index + 1] === '[') {
      const image = parseLinkAt(source, index, true);
      if (image) {
        push(image.node);
        index = image.end;
        continue;
      }
    }

    if (char === '[') {
      const link = parseLinkAt(source, index, false);
      if (link) {
        push(link.node);
        index = link.end;
        continue;
      }
    }

    if (char === '*' || char === '_') {
      const emphasis = parseEmphasisAt(source, index);
      if (emphasis) {
        push(emphasis.node);
        index = emphasis.end;
        continue;
      }
    }

    text += char;
    index += 1;
  }

  flush();
  return nodes;
}

/** Parses Markdown L1 into the neutral AST. */
export function parseMarkdown(source: string): MarkdownBlock[] {
  return parseBlocks(normalize(source).split('\n'));
}

/** Built-in L1 parser. */
export const markdownParser: MarkdownParser = {
  id: 'lumbre-l1',
  parse: parseMarkdown,
};
