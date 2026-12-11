import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const source = readFileSync(
  resolve(process.cwd(), 'apps/site/src/playground/playground-app.ts'),
  'utf8',
);

function demoMarkup(): string {
  const start = source.indexOf('const demos = `');
  const end = source.indexOf('`;\n\napp.innerHTML = renderShell(demos);', start);
  if (start < 0 || end < 0) throw new Error('Could not locate the playground demo markup');
  return source.slice(start, end);
}

describe('playground source', () => {
  it('uses unique element ids in the demo markup', () => {
    const ids = [...demoMarkup().matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]!);
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    expect(duplicates).toEqual([]);
  });

  it('queries ids that exist in the demo markup', () => {
    const ids = new Set([...demoMarkup().matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]!));
    const queried = [...source.matchAll(/querySelector(?:<[^>]*>)?\('#([^']+)'\)/g)].map(
      (match) => match[1]!,
    );
    const missing = [...new Set(queried)].filter(
      (id) => !ids.has(id) && !['app', 'theme', 'viewport'].includes(id),
    );
    expect(missing).toEqual([]);
  });

  it('uses lm-select queries for lm-select elements', () => {
    const markup = demoMarkup();
    const elements = new Map<string, string>();
    for (const match of markup.matchAll(/<([a-z][\w-]*)\b[^>]*\sid="([^"]+)"[^>]*>/g)) {
      elements.set(match[2]!, match[1]!);
    }
    const mismatches = [...source.matchAll(/querySelector<LmSelect>\('#([^']+)'\)/g)].flatMap(
      (match) => {
        const tag = elements.get(match[1]!);
        return tag && tag !== 'lm-select' ? [{ id: match[1], tag }] : [];
      },
    );
    expect(mismatches).toEqual([]);
  });
});
