import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLAYGROUND_PAGES } from './registry.js';

const root = resolve(process.cwd(), 'apps/site/src/playground');
const sectionsDirectory = resolve(root, 'sections');
const sectionFiles = readdirSync(sectionsDirectory).filter(
  (file) => file.endsWith('.ts') && !['samples.ts', 'shared.ts'].includes(file),
);
const sectionSources = new Map(
  sectionFiles.map((file) => [file, readFileSync(resolve(sectionsDirectory, file), 'utf8')]),
);
const bootSource = readFileSync(resolve(root, 'playground-app.ts'), 'utf8');
const loadersSource = readFileSync(resolve(root, 'loaders.ts'), 'utf8');

function markupOf(source: string): string {
  const start = source.indexOf('const markup = `');
  const end = source.indexOf('\n`;', start);
  if (start < 0 || end < 0) throw new Error('Could not locate the section markup');
  return source.slice(start, end);
}

function idsOf(markup: string): string[] {
  return [...markup.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]!);
}

describe('playground source', () => {
  it('gives every registered page a lazy section module', () => {
    const modules = new Set(sectionFiles.map((file) => file.replace(/\.ts$/, '')));
    const missing = PLAYGROUND_PAGES.filter((page) => !modules.has(page.id)).map((page) => page.id);
    expect(missing).toEqual([]);
    for (const page of PLAYGROUND_PAGES) {
      expect(loadersSource).toContain(`import('./sections/${page.id}.js')`);
    }
  });

  it('keeps component imports out of the shell boot', () => {
    expect(bootSource).not.toContain('@lumbre-ui/components');
    expect(loadersSource).not.toContain('@lumbre-ui/components');
    const staticImports = [...bootSource.matchAll(/^import [^;]*from '([^']+)';/gm)].map(
      (match) => match[1]!,
    );
    expect(staticImports.filter((specifier) => specifier.includes('/sections/'))).toEqual([]);
  });

  it('uses unique element ids inside each section', () => {
    for (const [file, source] of sectionSources) {
      const ids = idsOf(markupOf(source));
      const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
      expect({ file, duplicates }).toEqual({ file, duplicates: [] });
    }
  });

  it('queries only ids that exist in the same section', () => {
    for (const [file, source] of sectionSources) {
      const ids = new Set(idsOf(markupOf(source)));
      const queried = [...source.matchAll(/querySelector(?:<[^>]*>)?\('#([^']+)'\)/g)].map(
        (match) => match[1]!,
      );
      const missing = [...new Set(queried)].filter(
        (id) => !ids.has(id) && !['app', 'theme', 'viewport'].includes(id),
      );
      expect({ file, missing }).toEqual({ file, missing: [] });
    }
  });

  it('uses lm-select queries for lm-select elements', () => {
    for (const [file, source] of sectionSources) {
      const elements = new Map<string, string>();
      for (const match of markupOf(source).matchAll(/<([a-z][\w-]*)\b[^>]*\sid="([^"]+)"[^>]*>/g)) {
        elements.set(match[2]!, match[1]!);
      }
      const mismatches = [...source.matchAll(/querySelector<LmSelect>\('#([^']+)'\)/g)].flatMap(
        (match) => {
          const tag = elements.get(match[1]!);
          return tag && tag !== 'lm-select' ? [{ file, id: match[1], tag }] : [];
        },
      );
      expect(mismatches).toEqual([]);
    }
  });
});
