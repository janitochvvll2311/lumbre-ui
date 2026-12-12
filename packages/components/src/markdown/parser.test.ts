import { describe, expect, it } from 'vitest';
import type { MarkdownBlock } from './ast.js';
import { markdownParser, parseMarkdown } from './parser.js';

function first(source: string): MarkdownBlock {
  const blocks = parseMarkdown(source);
  const block = blocks[0];
  if (!block) throw new Error('Missing block');
  return block;
}

describe('Markdown L1 blocks', () => {
  it('parses paragraphs and ATX headings', () => {
    const blocks = parseMarkdown('# Title\n\nHello **world**.\n\n### Sub');

    expect(blocks).toEqual([
      { type: 'heading', depth: 1, children: [{ type: 'text', value: 'Title' }] },
      {
        type: 'paragraph',
        children: [
          { type: 'text', value: 'Hello ' },
          { type: 'strong', children: [{ type: 'text', value: 'world' }] },
          { type: 'text', value: '.' },
        ],
      },
      { type: 'heading', depth: 3, children: [{ type: 'text', value: 'Sub' }] },
    ]);
  });

  it('parses fenced code and keeps the info string language', () => {
    expect(parseMarkdown('```ts title="main.ts"\nconst a = 1;\n```')).toEqual([
      { type: 'code', language: 'ts', value: 'const a = 1;' },
    ]);
    expect(parseMarkdown('~~~ html\n<p>x</p>\n~~~')).toEqual([
      { type: 'code', language: 'html', value: '<p>x</p>' },
    ]);
  });

  it('parses nested blockquotes', () => {
    const block = first('> Outer\n> > Inner\n> Tail');

    expect(block).toEqual({
      type: 'blockquote',
      children: [
        {
          type: 'paragraph',
          children: [{ type: 'text', value: 'Outer' }],
        },
        {
          type: 'blockquote',
          children: [
            {
              type: 'paragraph',
              children: [{ type: 'text', value: 'Inner' }],
            },
          ],
        },
        {
          type: 'paragraph',
          children: [{ type: 'text', value: 'Tail' }],
        },
      ],
    });
  });

  it('parses tight lists, ordered lists and nested items', () => {
    const tight = first('- One\n- Two\n  - Nested');
    expect(tight).toEqual({
      type: 'list',
      ordered: false,
      start: 1,
      tight: true,
      items: [
        [{ type: 'paragraph', children: [{ type: 'text', value: 'One' }] }],
        [
          { type: 'paragraph', children: [{ type: 'text', value: 'Two' }] },
          {
            type: 'list',
            ordered: false,
            start: 1,
            tight: true,
            items: [[{ type: 'paragraph', children: [{ type: 'text', value: 'Nested' }] }]],
          },
        ],
      ],
    });

    const ordered = first('3. Three\n4. Four');
    expect(ordered).toMatchObject({ type: 'list', ordered: true, start: 3, tight: true });

    const mixed = parseMarkdown('- Bullet\n\n1. Ordered');
    expect(mixed[0]).toMatchObject({ type: 'list', ordered: false, tight: true });
    expect(mixed[1]).toMatchObject({ type: 'list', ordered: true, tight: true });
  });

  it('marks lists with blank lines as loose', () => {
    const loose = first('- One\n\n- Two');

    expect(loose).toMatchObject({ type: 'list', tight: false });
    expect(loose).toMatchObject({
      items: [
        [{ type: 'paragraph', children: [{ type: 'text', value: 'One' }] }],
        [{ type: 'paragraph', children: [{ type: 'text', value: 'Two' }] }],
      ],
    });
  });

  it('parses thematic breaks', () => {
    expect(parseMarkdown('a\n\n---\n\nb').map((block) => block.type)).toEqual([
      'paragraph',
      'thematicBreak',
      'paragraph',
    ]);
  });

  it('degrades unsupported setext headings and indented code to text', () => {
    expect(parseMarkdown('Title\n---').map((block) => block.type)).toEqual([
      'paragraph',
      'thematicBreak',
    ]);

    expect(parseMarkdown('    indented code')).toEqual([
      {
        type: 'paragraph',
        children: [{ type: 'text', value: ' indented code' }],
      },
    ]);
  });

  it('keeps raw HTML as text instead of injecting it', () => {
    expect(parseMarkdown('<script>alert(1)</script>')).toEqual([
      {
        type: 'paragraph',
        children: [{ type: 'text', value: '<script>alert(1)</script>' }],
      },
    ]);
  });

  it('returns no blocks for empty source', () => {
    expect(parseMarkdown('')).toEqual([]);
  });

  it('exposes the built-in parser id', () => {
    expect(markdownParser.id).toBe('lumbre-l1');
  });
});

describe('Markdown L1 inline', () => {
  it('parses emphasis, strong and combined emphasis', () => {
    expect(parseMarkdown('*em* **strong** ***both***')).toEqual([
      {
        type: 'paragraph',
        children: [
          { type: 'emph', children: [{ type: 'text', value: 'em' }] },
          { type: 'text', value: ' ' },
          { type: 'strong', children: [{ type: 'text', value: 'strong' }] },
          { type: 'text', value: ' ' },
          {
            type: 'emph',
            children: [{ type: 'strong', children: [{ type: 'text', value: 'both' }] }],
          },
        ],
      },
    ]);
  });

  it('parses inline code and pages code span whitespace', () => {
    expect(parseMarkdown('Use `a  b` here.')).toEqual([
      {
        type: 'paragraph',
        children: [
          { type: 'text', value: 'Use ' },
          { type: 'code', value: 'a  b' },
          { type: 'text', value: ' here.' },
        ],
      },
    ]);

    expect(parseMarkdown('` code `')).toEqual([
      { type: 'paragraph', children: [{ type: 'code', value: 'code' }] },
    ]);
  });

  it('parses links and titles', () => {
    expect(parseMarkdown('[Lumbre](https://example.com "Home")')).toEqual([
      {
        type: 'paragraph',
        children: [
          {
            type: 'link',
            destination: 'https://example.com',
            title: 'Home',
            children: [{ type: 'text', value: 'Lumbre' }],
          },
        ],
      },
    ]);

    expect(parseMarkdown('[empty]()')).toEqual([
      {
        type: 'paragraph',
        children: [
          {
            type: 'link',
            destination: '',
            title: '',
            children: [{ type: 'text', value: 'empty' }],
          },
        ],
      },
    ]);
  });

  it('parses images and autolinks', () => {
    expect(parseMarkdown('![Alt](/cover.png) <https://example.com> <a@b.co>')).toEqual([
      {
        type: 'paragraph',
        children: [
          { type: 'image', destination: '/cover.png', title: '', alt: 'Alt' },
          { type: 'text', value: ' ' },
          {
            type: 'link',
            destination: 'https://example.com',
            title: '',
            children: [{ type: 'text', value: 'https://example.com' }],
          },
          { type: 'text', value: ' ' },
          {
            type: 'link',
            destination: 'mailto:a@b.co',
            title: '',
            children: [{ type: 'text', value: 'a@b.co' }],
          },
        ],
      },
    ]);
  });

  it('parses escapes and entities', () => {
    expect(parseMarkdown('\\*not em\\* &amp; &#65; &#x42;')).toEqual([
      {
        type: 'paragraph',
        children: [{ type: 'text', value: '*not em* & A B' }],
      },
    ]);
  });

  it('parses soft and hard breaks', () => {
    expect(parseMarkdown('one\ntwo')).toEqual([
      {
        type: 'paragraph',
        children: [
          { type: 'text', value: 'one' },
          { type: 'softbreak' },
          { type: 'text', value: 'two' },
        ],
      },
    ]);

    expect(parseMarkdown('one  \ntwo')).toEqual([
      {
        type: 'paragraph',
        children: [
          { type: 'text', value: 'one' },
          { type: 'hardbreak' },
          { type: 'text', value: 'two' },
        ],
      },
    ]);

    expect(parseMarkdown('one\\\ntwo')).toEqual([
      {
        type: 'paragraph',
        children: [
          { type: 'text', value: 'one' },
          { type: 'hardbreak' },
          { type: 'text', value: 'two' },
        ],
      },
    ]);
  });

  it('leaves unsupported reference links and tables as text', () => {
    expect(parseMarkdown('[label][ref]')).toEqual([
      {
        type: 'paragraph',
        children: [{ type: 'text', value: '[label][ref]' }],
      },
    ]);

    expect(parseMarkdown('| a | b |\n| - | - |')).toEqual([
      {
        type: 'paragraph',
        children: [
          { type: 'text', value: '| a | b |' },
          { type: 'softbreak' },
          { type: 'text', value: '| - | - |' },
        ],
      },
    ]);
  });
});
