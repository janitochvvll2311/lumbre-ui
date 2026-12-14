import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');

interface PackageJson {
  exports: Record<string, { import?: string }>;
  sideEffects: string[];
}

interface SizeEntry {
  name: string;
  path: string;
}

const pkg = JSON.parse(read('../package.json')) as PackageJson;
const sizes = JSON.parse(read('../../../.size-limit.json')) as SizeEntry[];

/** Optional engine surfaces that must stay outside the element entry. */
const SURFACES = [
  {
    name: 'code highlighters',
    entry: 'code/index.ts',
    module: 'code/highlighters/index.ts',
    subpaths: [
      'code/highlighters',
      'code/highlighters/systems',
      'code/highlighters/scripting',
      'code/highlighters/structured',
      'code/highlighters/all',
      'code/highlighters/jsx',
    ],
  },
  {
    name: 'code editor diagnostics',
    entry: 'code-editor/index.ts',
    module: 'code-editor/diagnostics/index.ts',
    subpaths: ['code-editor/diagnostics'],
  },
  {
    name: 'code editor symbols',
    entry: 'code-editor/index.ts',
    module: 'code-editor/symbols/index.ts',
    subpaths: ['code-editor/symbols'],
  },
  {
    name: 'terminal xterm adapter',
    entry: 'terminal/index.ts',
    module: 'terminal/xterm.ts',
    subpaths: ['terminal/xterm'],
  },
] as const;

describe('optional engine packaging', () => {
  it('keeps every optional engine out of the aggregate entry', () => {
    const aggregate = read('index.ts');
    for (const fragment of [
      'code/highlighters',
      'code-editor/diagnostics',
      'code-editor/symbols',
      'terminal/xterm',
      'chart/renderers',
    ]) {
      expect(aggregate, `${fragment} must not be imported by src/index.ts`).not.toContain(fragment);
    }
  });

  it.each(SURFACES)('keeps $name out of its element entry', ({ entry, module }) => {
    const source = module.replace(/\.ts$/, '.js');
    const fileName = module.split('/').pop()?.replace(/\.ts$/, '') ?? module;
    const element = read(entry);
    expect(element).not.toContain(source);
    expect(element).not.toContain(`/${fileName}`);
  });

  it.each(SURFACES)('never registers $name at import time', ({ module }) => {
    const source = read(module);
    expect(source).not.toMatch(/^register[A-Z]\w*\(/m);
    expect(source).not.toMatch(
      /^\s*register(?:CodeHighlighter|ChartRenderer|FilePreviewRenderer)\(/m,
    );
  });

  it.each(SURFACES.flatMap((surface) => surface.subpaths.map((subpath) => [subpath])))(
    'publishes %s as an opt-in subpath with a budget',
    (subpath) => {
      expect(pkg.exports[`./${subpath}`], `missing exports entry for ./${subpath}`).toBeDefined();
      const budget = sizes.some((entry) => entry.path.includes(`dist/${subpath}`));
      expect(budget, `missing .size-limit.json budget for ${subpath}`).toBe(true);
    },
  );

  it('declares side effects only for element entries', () => {
    expect(pkg.sideEffects.length).toBeGreaterThan(0);
    for (const entry of pkg.sideEffects) {
      expect(entry, 'glob side effect patterns defeat tree shaking').not.toContain('*');
      if (entry === './dist/index.js') continue;
      const match = /^\.\/dist\/(.+)\/index\.js$/.exec(entry);
      expect(match, `unexpected side effect entry ${entry}`).not.toBeNull();
      const source = match?.[1] ?? '';
      expect(() => read(`${source}/index.ts`)).not.toThrow();
    }
  });

  it('never marks a pure opt-in module as side effectful', () => {
    for (const subpath of ['code-editor/diagnostics', 'code-editor/symbols', 'terminal/xterm']) {
      expect(pkg.sideEffects.some((entry) => entry.includes(subpath))).toBe(false);
    }
  });
});
