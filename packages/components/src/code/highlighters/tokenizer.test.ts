import { describe, expect, it } from 'vitest';
import type { CodeLine } from '../tokens.js';
import {
  astroHighlighter,
  createCodeHighlighter,
  cssHighlighter,
  diffHighlighter,
  htmlHighlighter,
  javascriptHighlighter,
  jsonHighlighter,
  litHighlighter,
  scssHighlighter,
  shellHighlighter,
  sqlHighlighter,
  typescriptHighlighter,
  vueHighlighter,
  xmlHighlighter,
} from './index.js';

function text(lines: readonly CodeLine[]): string {
  return lines.map((line) => line.map((token) => token.value).join('')).join('\n');
}

function tokens(lines: readonly CodeLine[]): Array<{ type: string; value: string }> {
  return lines.flat();
}

function has(lines: readonly CodeLine[], type: string, value: string): boolean {
  return tokens(lines).some((token) => token.type === type && token.value === value);
}

const SAMPLES: Array<
  [string, { tokenize: (code: string, language: string) => CodeLine[] }, string, string]
> = [
  [
    'javascript',
    javascriptHighlighter,
    'javascript',
    `const answer = 42;
function greet(name) {
  return \`Hello \${name}\`;
}
// comment
const obj = { value: true };
console.log(obj.value);`,
  ],
  [
    'typescript',
    typescriptHighlighter,
    'typescript',
    `interface User {
  name: string;
  active?: boolean;
}
const user: User = { name: 'Ada', active: true };`,
  ],
  ['json', jsonHighlighter, 'json', `{"name": "Ada", "age": 42, "active": true, "missing": null}`],
  [
    'css',
    cssHighlighter,
    'css',
    `:root { --accent: #4666e0; }
.button:hover { color: var(--accent); padding: 0.5rem; }
@media (min-width: 40rem) { .button { display: none; } }`,
  ],
  [
    'scss',
    scssHighlighter,
    'scss',
    `$brand: #fff;
// comment
.a { color: $brand; }`,
  ],
  [
    'html',
    htmlHighlighter,
    'html',
    `<!-- comment -->
<div class="card" data-x='1'>Text</div>`,
  ],
  ['xml', xmlHighlighter, 'xml', `<?xml version="1.0"?><root><![CDATA[<x>]]></root>`],
  [
    'shell',
    shellHighlighter,
    'shell',
    `#!/bin/sh
NAME="Lumbre"
if [ -n "$NAME" ]; then
  echo $NAME # greet
fi`,
  ],
  [
    'sql',
    sqlHighlighter,
    'sql',
    `SELECT name, age FROM users WHERE active = true AND age > 21; -- filter
SELECT 'it''s';`,
  ],
  [
    'diff',
    diffHighlighter,
    'diff',
    `@@ -1 +1 @@
-old
+new
--- a/file
+++ b/file`,
  ],
  [
    'lit',
    litHighlighter,
    'lit',
    `const view = html\`
  <div class="card">\${name}</div>
\`;

const styles = css\`
  :host { color: red; }
\`;`,
  ],
];

describe('built-in highlighters', () => {
  it.each(SAMPLES)(
    '%s round-trips every source character',
    (_name, highlighter, language, code) => {
      const lines = highlighter.tokenize(code, language);

      expect(text(lines)).toBe(code);
      expect(lines.length).toBe(code.split('\n').length);
    },
  );

  it('highlights JavaScript keywords, functions, strings, comments and properties', () => {
    const lines = javascriptHighlighter.tokenize(SAMPLES[0]![3], 'javascript');

    expect(has(lines, 'keyword', 'const')).toBe(true);
    expect(has(lines, 'keyword', 'function')).toBe(true);
    expect(has(lines, 'keyword', 'return')).toBe(true);
    expect(has(lines, 'function', 'greet')).toBe(true);
    expect(has(lines, 'string', 'Hello ')).toBe(true);
    expect(has(lines, 'operator', '${')).toBe(true);
    expect(has(lines, 'operator', '}')).toBe(true);
    expect(has(lines, 'comment', '// comment')).toBe(true);
    expect(has(lines, 'number', '42')).toBe(true);
    expect(has(lines, 'boolean', 'true')).toBe(true);
    expect(has(lines, 'property', 'value')).toBe(true);
  });

  it('highlights JavaScript regex literals and numeric separators', () => {
    const lines = javascriptHighlighter.tokenize(
      'const re = /ab+c/gi; const n = 1_000; const hex = 0xFF_FF; const big = 42n;',
      'javascript',
    );

    expect(has(lines, 'regex', '/ab+c/gi')).toBe(true);
    expect(has(lines, 'number', '1_000')).toBe(true);
    expect(has(lines, 'number', '0xFF_FF')).toBe(true);
    expect(has(lines, 'number', '42n')).toBe(true);
    expect(has(lines, 'operator', '/')).toBe(false);
  });

  it('keeps single and double quoted strings on one line', () => {
    const lines = javascriptHighlighter.tokenize("const a = 'open\nconst b = 2;", 'javascript');

    expect(has(lines, 'string', "'open")).toBe(true);
    expect(has(lines, 'keyword', 'const')).toBe(true);
    expect(lines[1]?.some((token) => token.type === 'string')).toBe(false);
  });

  it('allows template strings to span lines', () => {
    const lines = javascriptHighlighter.tokenize('const t = `a\nb`;', 'javascript');

    expect(has(lines, 'string', 'a')).toBe(true);
    expect(has(lines, 'string', 'b')).toBe(true);
    expect(lines[0]?.some((token) => token.type === 'punctuation' && token.value === '`')).toBe(
      true,
    );
    expect(
      lines[1]?.some((token) => token.type === 'punctuation' && token.value.includes('`')),
    ).toBe(true);
  });

  it('highlights TypeScript keywords and primitive types', () => {
    const lines = typescriptHighlighter.tokenize(SAMPLES[1]![3], 'typescript');

    expect(has(lines, 'keyword', 'interface')).toBe(true);
    expect(has(lines, 'type', 'string')).toBe(true);
    expect(has(lines, 'type', 'boolean')).toBe(true);
    expect(has(lines, 'string', "'Ada'")).toBe(true);
    expect(has(lines, 'property', 'name')).toBe(true);
    expect(has(lines, 'property', 'active')).toBe(true);
  });

  it('marks JSON keys as properties', () => {
    const lines = jsonHighlighter.tokenize(SAMPLES[2]![3], 'json');

    expect(has(lines, 'property', '"name"')).toBe(true);
    expect(has(lines, 'string', '"Ada"')).toBe(true);
    expect(has(lines, 'number', '42')).toBe(true);
    expect(has(lines, 'boolean', 'true')).toBe(true);
    expect(has(lines, 'constant', 'null')).toBe(true);
  });

  it('highlights CSS selectors, properties, colors and units', () => {
    const lines = cssHighlighter.tokenize(SAMPLES[3]![3], 'css');

    expect(has(lines, 'tag', 'root')).toBe(true);
    expect(has(lines, 'property', 'color')).toBe(true);
    expect(has(lines, 'number', '#4666e0')).toBe(true);
    expect(has(lines, 'number', '0.5rem')).toBe(true);
    expect(has(lines, 'keyword', '@media')).toBe(true);
  });

  it('highlights SCSS variables and line comments', () => {
    const lines = scssHighlighter.tokenize(SAMPLES[4]![3], 'scss');

    expect(has(lines, 'variable', '$brand')).toBe(true);
    expect(has(lines, 'comment', '// comment')).toBe(true);
    expect(has(lines, 'property', 'color')).toBe(true);
  });

  it('highlights markup tags, attributes, strings and comments', () => {
    const lines = htmlHighlighter.tokenize(SAMPLES[5]![3], 'html');

    expect(has(lines, 'comment', '<!-- comment -->')).toBe(true);
    expect(has(lines, 'tag', 'div')).toBe(true);
    expect(has(lines, 'attribute', 'class')).toBe(true);
    expect(has(lines, 'string', '"card"')).toBe(true);
    expect(has(lines, 'string', "'1'")).toBe(true);
  });

  it('highlights XML declarations and CDATA', () => {
    const lines = xmlHighlighter.tokenize(SAMPLES[6]![3], 'xml');

    expect(has(lines, 'meta', '<?xml version="1.0"?>')).toBe(true);
    expect(has(lines, 'tag', 'root')).toBe(true);
    expect(has(lines, 'meta', '<![CDATA[<x>]]>')).toBe(true);
  });

  it('highlights shell keywords, variables and comments', () => {
    const lines = shellHighlighter.tokenize(SAMPLES[7]![3], 'shell');

    expect(has(lines, 'comment', '#!/bin/sh')).toBe(true);
    expect(has(lines, 'keyword', 'if')).toBe(true);
    expect(has(lines, 'keyword', 'then')).toBe(true);
    expect(has(lines, 'keyword', 'fi')).toBe(true);
    expect(has(lines, 'variable', '$NAME')).toBe(true);
    expect(has(lines, 'comment', '# greet')).toBe(true);
  });

  it('highlights SQL keywords case-insensitively and escaped strings', () => {
    const lines = sqlHighlighter.tokenize(SAMPLES[8]![3], 'sql');

    expect(has(lines, 'keyword', 'SELECT')).toBe(true);
    expect(has(lines, 'keyword', 'FROM')).toBe(true);
    expect(has(lines, 'keyword', 'WHERE')).toBe(true);
    expect(has(lines, 'keyword', 'AND')).toBe(true);
    expect(has(lines, 'string', "'it''s'")).toBe(true);
    expect(has(lines, 'number', '21')).toBe(true);
    expect(has(lines, 'boolean', 'true')).toBe(true);
  });

  it('highlights diff lines', () => {
    const lines = diffHighlighter.tokenize(SAMPLES[9]![3], 'diff');

    expect(has(lines, 'meta', '@@ -1 +1 @@')).toBe(true);
    expect(has(lines, 'deleted', '-old')).toBe(true);
    expect(has(lines, 'inserted', '+new')).toBe(true);
    expect(has(lines, 'meta', '--- a/file')).toBe(true);
    expect(has(lines, 'meta', '+++ b/file')).toBe(true);
  });

  it('enriches JavaScript globals, constants and typed arrays', () => {
    const lines = javascriptHighlighter.tokenize(
      'const data = new Uint8Array(4); const empty = null; const nav = navigator.clipboard;',
      'javascript',
    );

    expect(has(lines, 'type', 'Uint8Array')).toBe(true);
    expect(has(lines, 'constant', 'null')).toBe(true);
    expect(has(lines, 'type', 'navigator')).toBe(true);
    expect(has(lines, 'property', 'clipboard')).toBe(true);
  });

  it('enriches CSS values with constants', () => {
    const lines = cssHighlighter.tokenize(
      'a { display: grid; color: currentColor; position: sticky; }',
      'css',
    );

    expect(has(lines, 'property', 'display')).toBe(true);
    expect(has(lines, 'constant', 'grid')).toBe(true);
    expect(has(lines, 'constant', 'currentColor')).toBe(true);
    expect(has(lines, 'constant', 'sticky')).toBe(true);
  });

  it('highlights HTML entities as constants', () => {
    const lines = htmlHighlighter.tokenize('<p>A &amp; B &copy; 2026</p>', 'html');

    expect(has(lines, 'constant', '&amp;')).toBe(true);
    expect(has(lines, 'constant', '&copy;')).toBe(true);
    expect(has(lines, 'tag', 'p')).toBe(true);
  });

  it('enriches shell builtins and SQL functions and types', () => {
    const shellLines = shellHighlighter.tokenize('printf "%s\\n" $name', 'shell');
    expect(has(shellLines, 'keyword', 'printf')).toBe(true);
    expect(has(shellLines, 'variable', '$name')).toBe(true);

    const sqlLines = sqlHighlighter.tokenize('SELECT count(*), jsonb, tsvector FROM users;', 'sql');
    expect(has(sqlLines, 'function', 'count')).toBe(true);
    expect(has(sqlLines, 'type', 'jsonb')).toBe(true);
    expect(has(sqlLines, 'type', 'tsvector')).toBe(true);
  });

  it('tokenizes Lit html, css and expressions', () => {
    const code =
      'const view = html`<div class="card">${name}</div>`;\n' +
      'const styles = css`:host { color: red; }`;';
    const lines = litHighlighter.tokenize(code, 'lit');
    const tokens = lines.flat();

    expect(text(lines)).toBe(code);
    expect(tokens.some((token) => token.type === 'keyword' && token.value === 'const')).toBe(true);
    expect(tokens.some((token) => token.type === 'tag' && token.value === 'div')).toBe(true);
    expect(tokens.some((token) => token.type === 'string' && token.value === '"card"')).toBe(true);
    expect(tokens.some((token) => token.type === 'operator' && token.value === '${')).toBe(true);
    expect(tokens.some((token) => token.type === 'property' && token.value === 'color')).toBe(true);
  });

  it('keeps nested Lit templates inside expressions', () => {
    const code = 'const view = html`<ul>${items.map((item) => html`<li>${item}</li>`)}</ul>`;';
    const lines = litHighlighter.tokenize(code, 'lit');

    expect(text(lines)).toBe(code);
    expect(lines.length).toBe(1);
    expect(
      lines
        .flat()
        .filter((token) => token.type === 'tag')
        .map((token) => token.value),
    ).toEqual(['ul', 'li', 'li', 'ul']);
  });

  it('ignores template delimiters inside expression strings and comments', () => {
    const code =
      'const view = html`<p>${format("}") /* ${notATemplate} */}</p>`;' +
      '\nconst other = html`<p>${value}</p>`;';
    const lines = litHighlighter.tokenize(code, 'lit');
    const tokens = lines.flat();

    expect(text(lines)).toBe(code);
    expect(tokens.filter((token) => token.type === 'tag').map((token) => token.value)).toEqual([
      'p',
      'p',
      'p',
      'p',
    ]);
    expect(tokens.some((token) => token.type === 'function' && token.value === 'format')).toBe(
      true,
    );
  });

  it('keeps multiline Lit expressions and tags highlighted', () => {
    const code = [
      'const view = html`',
      '  <div',
      '    class="card"',
      '  >',
      '    ${items',
      '      .map((item) => item.label)}',
      '  </div>',
      '`;',
    ].join('\n');
    const lines = litHighlighter.tokenize(code, 'lit');

    expect(text(lines)).toBe(code);
    expect(lines.length).toBe(code.split('\n').length);
    expect(has(lines, 'attribute', 'class')).toBe(true);
    expect(has(lines, 'string', '"card"')).toBe(true);
    expect(has(lines, 'tag', 'div')).toBe(true);
    expect(has(lines, 'function', 'map')).toBe(true);
  });

  it('treats untagged templates as JavaScript and keeps them intact', () => {
    const code = 'const greet = `Hello ${name}`;\nconst note = greeting;';
    const lines = litHighlighter.tokenize(code, 'lit');

    expect(text(lines)).toBe(code);
    expect(lines.flat().some((token) => token.type === 'tag')).toBe(false);
    expect(has(lines, 'keyword', 'const')).toBe(true);
  });

  it('keeps HTML, Vue and Astro markup on their own ids', () => {
    expect(htmlHighlighter.languages).toEqual(['html']);
    expect(vueHighlighter.languages).toEqual(['vue']);
    expect(astroHighlighter.languages).toEqual(['astro']);

    const lines = vueHighlighter.tokenize('<template><div>Hi</div></template>', 'vue');
    expect(text(lines)).toBe('<template><div>Hi</div></template>');
    expect(has(lines, 'tag', 'template')).toBe(true);
  });

  it('routes svg and unsafeCSS templates through the embedded catalog', () => {
    const code =
      'const icon = svg`<circle r="1"></circle>`;\n' +
      'const styles = unsafeCSS`:host { color: red; }`;';
    const lines = litHighlighter.tokenize(code, 'lit');

    expect(text(lines)).toBe(code);
    expect(has(lines, 'tag', 'circle')).toBe(true);
    expect(has(lines, 'attribute', 'r')).toBe(true);
    expect(has(lines, 'property', 'color')).toBe(true);
  });

  it('routes expressions in untagged templates', () => {
    const code = 'const text = `Hello ${items.map((item) => item.label)}`;';
    const lines = litHighlighter.tokenize(code, 'lit');

    expect(text(lines)).toBe(code);
    expect(has(lines, 'function', 'map')).toBe(true);
    expect(has(lines, 'property', 'label')).toBe(true);
  });

  it('limits block-scoped properties to keys', () => {
    const lines = typescriptHighlighter.tokenize(
      'interface U {\n  active?: boolean;\n  name: string;\n}\n' +
        'function f() {\n  const total: number = 1;\n  outer: for (;;) {}\n  return { value: total };\n}',
      'typescript',
    );

    expect(has(lines, 'property', 'active')).toBe(true);
    expect(has(lines, 'property', 'name')).toBe(true);
    expect(has(lines, 'property', 'value')).toBe(true);
    expect(has(lines, 'property', 'total')).toBe(false);
    expect(has(lines, 'property', 'outer')).toBe(false);
  });

  it('keeps SCSS declarations after routed segments', () => {
    const plain = scssHighlighter.tokenize('a { content: "x"; color: red; }', 'scss');
    expect(has(plain, 'property', 'color')).toBe(true);

    const code = '.a {\n  color: "#{$c}";\n  background: red;\n}';
    const lines = scssHighlighter.tokenize(code, 'scss');

    expect(text(lines)).toBe(code);
    expect(has(lines, 'property', 'color')).toBe(true);
    expect(has(lines, 'property', 'background')).toBe(true);
    expect(has(lines, 'tag', 'background')).toBe(false);
  });

  it('creates a highlighter from a custom definition', () => {
    const custom = createCodeHighlighter({
      id: 'lumbre',
      languages: ['lumbre'],
      keywords: ['rule'],
      strings: ['"'],
    });
    const lines = custom.tokenize('rule "value"', 'lumbre');

    expect(text(lines)).toBe('rule "value"');
    expect(has(lines, 'keyword', 'rule')).toBe(true);
    expect(has(lines, 'string', '"value"')).toBe(true);
  });
});
