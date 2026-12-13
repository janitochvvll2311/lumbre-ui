import { describe, expect, it } from 'vitest';
import {
  createSyntaxDiagnostics,
  getSyntaxDiagnosticLanguages,
  syntaxDiagnostics,
} from './syntax.js';

function messages(language: string, code: string): string[] {
  return syntaxDiagnostics(code, language).map((diagnostic) => diagnostic.message);
}

function errors(language: string, code: string): number {
  return syntaxDiagnostics(code, language).filter((diagnostic) => diagnostic.severity === 'error')
    .length;
}

describe('syntaxDiagnostics', () => {
  it('covers every resolved language except plaintext', () => {
    const languages = getSyntaxDiagnosticLanguages();
    expect(languages).toContain('typescript');
    expect(languages).toContain('python');
    expect(languages).toContain('makefile');
    expect(languages).not.toContain('plaintext');
    expect(languages).toHaveLength(35);
  });

  it('returns nothing for unknown and plain text languages', () => {
    expect(syntaxDiagnostics('const x = ;', 'unknown')).toEqual([]);
    expect(syntaxDiagnostics('anything (', 'plaintext')).toEqual([]);
  });

  it('does not resolve inherited object properties as languages', () => {
    for (const language of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      expect(syntaxDiagnostics('const x = (', language)).toEqual([]);
    }
  });

  it('reports unbalanced delimiters', () => {
    expect(messages('typescript', 'const value = [1, 2;')).toEqual([
      expect.stringContaining('Unclosed delimiter'),
    ]);
    expect(messages('typescript', 'const value = 1)')).toEqual([
      expect.stringContaining('Unexpected closing delimiter'),
    ]);
    expect(errors('typescript', 'const value = { ok: true };')).toBe(0);
  });

  it('ignores delimiters inside strings and comments', () => {
    expect(errors('typescript', 'const text = "}"; // )')).toBe(0);
    expect(errors('typescript', '/* { */ const value = 1;')).toBe(0);
    expect(errors('css', 'a { content: "}"; }')).toBe(0);
    expect(errors('sql', "SELECT 'it''s' FROM t;")).toBe(0);
    expect(errors('rust', "fn find<'a>(value: &'a str) -> &'a str { value }")).toBe(0);
    expect(errors('go', 'const view = `{ "a": 1 }`')).toBe(0);
  });

  it('skips regular expressions, templates and numeric separators', () => {
    expect(errors('javascript', 'const re = /\\)/; const ok = (1);')).toBe(0);
    expect(errors('typescript', 'const re = /[/(]/g; const n = 1_000;')).toBe(0);
    expect(errors('javascript', 'const view = `x ${value + (1)}`;')).toBe(0);
    expect(errors('javascript', 'const divisor = total / count / 2;')).toBe(0);
  });

  it('skips raw, long and heredoc literals', () => {
    expect(errors('rust', "fn f() { let c = ')'; let label: &'a str = \"x\"; }")).toBe(0);
    expect(errors('rust', 'let pattern = r#"\\)"#;')).toBe(0);
    expect(errors('cpp', 'auto text = R"( )";')).toBe(0);
    expect(errors('csharp', 'var path = @"C:\\";')).toBe(0);
    expect(errors('lua', 'local text = [[ ( ]]')).toBe(0);
    expect(errors('lua', '--[==[ ( ]==]\nlocal value = 1')).toBe(0);
    expect(errors('shell', 'cat <<EOF\n( unbalanced\nEOF\n')).toBe(0);
    expect(errors('shell', "echo 'C:\\path'")).toBe(0);
    expect(errors('php', '$x = <<<EOT\n{\nEOT;\n')).toBe(0);
    expect(errors('ruby', 'text = %q{ ( }\nnote = <<~EOS\n{\nEOS\n')).toBe(0);
    expect(errors('sql', 'SELECT $$ ( $$;')).toBe(0);
  });

  it('skips language-specific opaque regions', () => {
    expect(errors('yaml', 'script: |\n  echo (\n')).toBe(0);
    expect(errors('yaml', 'script: >-\n  echo {\n')).toBe(0);
    expect(errors('yaml', 'script: |2-\n  echo (\n')).toBe(0);
    expect(errors('yaml', 'script: | # note\n  echo (\n')).toBe(0);
    expect(errors('yaml', 'url: "a#b"\nvalue: key > other\n')).toBe(0);
    expect(errors('toml', "path = 'C:\\'\n")).toBe(0);
    expect(errors('ruby', '=begin\n(\n=end\n')).toBe(0);
    expect(errors('c', '#define OPEN (\nint value = 1;')).toBe(0);
    expect(errors('c', '#define OPEN ( \\\n  1\nint value = 1;')).toBe(0);
    expect(errors('css', 'a { background: url(data:image/svg+xml;utf8,<svg>(x)</svg>) }')).toBe(0);
    expect(errors('makefile', 'build:\n\techo (\n')).toBe(0);
    expect(errors('dockerfile', 'RUN echo (\n')).toBe(0);
  });

  it('detects nested comments', () => {
    expect(messages('rust', '/* a /* b */')).toEqual([
      expect.stringContaining('Unterminated comment'),
    ]);
    expect(messages('swift', '/* a /* b */')).toEqual([
      expect.stringContaining('Unterminated comment'),
    ]);
    expect(messages('kotlin', '/* a /* b */')).toEqual([
      expect.stringContaining('Unterminated comment'),
    ]);
    expect(errors('rust', '/* a /* b */ c */')).toBe(0);
  });

  it('reports unterminated strings and comments', () => {
    expect(messages('typescript', "const text = 'open;")).toEqual([
      expect.stringContaining('Unterminated string'),
    ]);
    expect(messages('typescript', '/* open')).toEqual([
      expect.stringContaining('Unterminated comment'),
    ]);
    expect(messages('json', '{"name": "open}')).toEqual([
      expect.stringContaining('Unterminated string'),
    ]);
    expect(messages('python', 'text = """open')).toEqual([
      expect.stringContaining('Unterminated string'),
    ]);
  });

  it('balances markup tags and skips raw text content', () => {
    expect(errors('html', '<div><span>Hi</span></div>')).toBe(0);
    expect(errors('html', '<img src="a.png"><br>')).toBe(0);
    expect(errors('html', '<p>Optional end')).toBe(0);
    expect(errors('html', '<script>if (a < b) {}</script>')).toBe(0);
    expect(errors('html', '<ul><li>One<li>Two</ul>')).toBe(0);

    expect(messages('html', '<div><span></div>')).toEqual([
      expect.stringContaining('Mismatched closing tag'),
    ]);
    expect(messages('html', '<div>')).toEqual([expect.stringContaining('Unclosed tag')]);
    expect(messages('xml', '<root><item></root>')).toEqual([
      expect.stringContaining('Mismatched closing tag'),
    ]);
    expect(messages('html', '<div class="open>')).toEqual([
      expect.stringContaining('Unterminated attribute value'),
    ]);
    expect(messages('html', '<div class="closed"')).toEqual([
      expect.stringContaining('Unterminated tag'),
    ]);
    expect(messages('html', '<div')).toEqual([expect.stringContaining('Unterminated tag')]);
  });

  it('validates Markdown fences and diff hunks', () => {
    expect(errors('markdown', '```ts\nconst x = 1;\n```')).toBe(0);
    expect(messages('markdown', '```ts\nconst x = 1;')).toEqual([
      expect.stringContaining('Unclosed code fence'),
    ]);
    expect(messages('markdown', 'Text `open')).toEqual([
      expect.stringContaining('Unclosed inline code'),
    ]);

    expect(errors('diff', '@@ -1 +1 @@\n-old\n+new')).toBe(0);
    expect(messages('diff', '@@ nope @@\n-old')).toEqual([
      expect.stringContaining('Invalid diff hunk'),
    ]);
    expect(messages('diff', '@@ -1,2 +1,2 @@\n-old\n+new')).toEqual([
      expect.stringContaining('Invalid diff hunk range'),
    ]);
  });

  it('diagnoses embedded script, style and Markdown fences with parent offsets', () => {
    expect(messages('html', '<script>const value = (1;</script>')).toEqual([
      expect.stringContaining('Unclosed delimiter'),
    ]);
    expect(messages('html', '<style>a { color: red;</style>')).toEqual([
      expect.stringContaining('Unclosed delimiter'),
    ]);
    expect(errors('vue', '<script setup lang="ts">const re = /\\)/;</script>')).toBe(0);
    expect(messages('vue', '<script lang="ts">const value = (</script>')).toEqual([
      expect.stringContaining('Unclosed delimiter'),
    ]);
    expect(messages('markdown', '```ts\nconst x = (\n```')).toEqual([
      expect.stringContaining('Unclosed delimiter'),
    ]);

    const diagnostic = syntaxDiagnostics('<style>a { color: red;</style>', 'html')[0];
    expect(diagnostic?.start).toBe(9);
  });

  it('reports unterminated templates, regexes and opaque literals', () => {
    expect(messages('javascript', 'const t = `x ${name`;')).toEqual([
      expect.stringContaining('Unterminated template expression'),
    ]);
    expect(messages('javascript', 'const re = /abc')).toEqual([
      expect.stringContaining('Unterminated regular expression'),
    ]);
    expect(messages('shell', 'cat <<EOF\nx')).toEqual([
      expect.stringContaining('Unterminated heredoc'),
    ]);
    expect(messages('rust', 'let x = r#"open')).toEqual([
      expect.stringContaining('Unterminated raw string'),
    ]);
    expect(messages('lua', 'local x = [[open')).toEqual([
      expect.stringContaining('Unterminated raw string'),
    ]);
  });

  it('checks JSX and TSX tags and expressions', () => {
    expect(errors('jsx', 'const view = <div className="card">{name}</div>;')).toBe(0);
    expect(errors('jsx', 'const view = <><span>{name}</span></>;')).toBe(0);
    expect(errors('tsx', 'const view = <User name={user.name} active />;')).toBe(0);
    expect(errors('jsx', 'const text = "<div>"; // </span>')).toBe(0);
    expect(errors('tsx', '<p>Visit https://example.com/docs</p>')).toBe(0);
    expect(errors('tsx', "<p>It's fine</p>")).toBe(0);
    expect(errors('tsx', '<p>a /* glob */ b</p>')).toBe(0);
    expect(errors('tsx', 'function f() { return <div>{name}</div>; }')).toBe(0);

    expect(messages('tsx', 'return <div>;')).toEqual([expect.stringContaining('Unclosed tag')]);
    expect(messages('tsx', 'throw <div>;')).toEqual([expect.stringContaining('Unclosed tag')]);
    expect(messages('jsx', 'const view = <div><span></div>;')).toEqual([
      expect.stringContaining('Mismatched closing tag'),
    ]);
    expect(messages('jsx', 'const view = <div>;')).toEqual([
      expect.stringContaining('Unclosed tag'),
    ]);
    expect(messages('jsx', 'const view = <div;')).toEqual([
      expect.stringContaining('Unterminated tag'),
    ]);
    expect(messages('jsx', 'const view = <div className="open>;')).toContainEqual(
      expect.stringContaining('Unterminated attribute value'),
    );
    expect(messages('jsx', 'const view = <div>{value + (1}</div>;')).toContainEqual(
      expect.stringContaining('Unclosed delimiter'),
    );
  });

  it('scans line-oriented languages without false positives', () => {
    expect(errors('shell', '#!/bin/sh\necho "hello # not a comment"')).toBe(0);
    expect(messages('shell', 'echo "open')).toEqual([
      expect.stringContaining('Unterminated string'),
    ]);
    expect(errors('yaml', 'name: "value" # comment')).toBe(0);
    expect(errors('toml', 'name = "value"\npath = \'a\'\n')).toBe(0);
    expect(errors('ini', '[section]\nkey=value\n')).toBe(0);
    expect(errors('dockerfile', 'FROM node:20\nRUN echo "${HOME}"')).toBe(0);
    expect(errors('makefile', 'build:\n\t@echo "ok"')).toBe(0);
    expect(errors('http', 'GET / HTTP/1.1')).toBe(0);
  });

  it('diagnoses interpolated code with parent offsets', () => {
    expect(messages('python', 'x = f"{foo(}"')).toEqual([
      expect.stringContaining('Unclosed delimiter'),
    ]);
    expect(syntaxDiagnostics('x = f"{foo(}"', 'python')[0]?.start).toBe(10);
    expect(errors('python', 'x = f"{name}"')).toBe(0);
    expect(errors('shell', 'echo "${NAME}"')).toBe(0);
    expect(errors('ruby', 's = "#{name}"')).toBe(0);
    expect(errors('swift', 'let s = "\\(name)"')).toBe(0);
    expect(errors('kotlin', 'val s = "${name}"')).toBe(0);
    expect(errors('csharp', 'var s = $"{{literal}}";')).toBe(0);
    expect(errors('php', '$s = "{$name}";')).toBe(0);
    expect(errors('scss', 'a { content: "#{$x}"; }')).toBe(0);
  });

  it('diagnoses Vue and Astro template expressions', () => {
    expect(errors('vue', '<p>{{ name }}</p>')).toBe(0);
    expect(messages('vue', '<p>{{ foo( }}</p>')).toEqual([
      expect.stringContaining('Unclosed delimiter'),
    ]);
    expect(errors('astro', '<p>{name}</p>')).toBe(0);
    expect(messages('astro', '<p>{foo(}</p>')).toEqual([
      expect.stringContaining('Unclosed delimiter'),
    ]);
    expect(messages('astro', '---\nconst x = (\n---\n<p>ok</p>')).toEqual([
      expect.stringContaining('Unclosed delimiter'),
    ]);
    expect(errors('html', '<p>{not an expression}</p>')).toBe(0);
  });

  it('creates a provider for the current or a pinned language', () => {
    const current = createSyntaxDiagnostics();
    expect(current({ value: 'const x = (', language: 'typescript' })).toHaveLength(1);
    expect(current({ value: 'const x = (', language: 'plaintext' })).toEqual([]);

    const pinned = createSyntaxDiagnostics('json');
    expect(pinned({ value: '{"a": 1', language: 'typescript' })).toHaveLength(1);
  });
});
