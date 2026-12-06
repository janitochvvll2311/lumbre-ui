// @vitest-environment node

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const srcDir = fileURLToPath(new URL('.', import.meta.url));
const tokensPath = fileURLToPath(new URL('../../tokens/src/tokens.json', import.meta.url));

interface TokenFile {
  semantic: Record<string, { $extensions?: Record<string, unknown> }>;
}

function styleFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return styleFiles(path);
    return path.endsWith('.styles.ts') ? [path] : [];
  });
}

describe('component state tokens', () => {
  const tokens = JSON.parse(readFileSync(tokensPath, 'utf8')) as TokenFile;
  const defined = new Set(Object.keys(tokens.semantic).map((name) => `--lm-color-${name}`));

  it('only use semantic color tokens that exist', () => {
    const used = new Set<string>();
    for (const file of styleFiles(srcDir)) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/--lm-color-[a-z0-9-]+/g)) used.add(match[0]);
    }

    const missing = [...used].filter((token) => !defined.has(token)).sort();
    expect(missing, `Undefined color tokens: ${missing.join(', ')}`).toEqual([]);
  });

  it('define a dark variant for every semantic color token', () => {
    const missing = Object.entries(tokens.semantic)
      .filter(([, token]) => !token.$extensions?.['dev.lumbre.dark'])
      .map(([name]) => name)
      .sort();
    expect(missing, `Semantic tokens without a dark variant: ${missing.join(', ')}`).toEqual([]);
  });
});
