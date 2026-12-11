// @vitest-environment node

import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SSR_FIXTURE_MANIFEST } from './ssr-fixture-manifest.js';

const manifest = JSON.parse(
  readFileSync(new URL('../packages/components/custom-elements.json', import.meta.url), 'utf8'),
) as {
  modules: Array<{ declarations?: Array<{ customElement?: boolean; tagName?: string }> }>;
};

const elementTags = new Set(
  manifest.modules
    .flatMap((module) => module.declarations ?? [])
    .filter((declaration) => declaration.customElement && declaration.tagName)
    .map((declaration) => declaration.tagName as string),
);

const fixtureTags = new Set(Object.values(SSR_FIXTURE_MANIFEST).map((fixture) => fixture.tag));

function componentEntryExists(entry: string): boolean {
  return existsSync(
    fileURLToPath(new URL(`../packages/components/src/${entry}/index.ts`, import.meta.url)),
  );
}

describe('SSR fixtures', () => {
  it('cover every public custom element exactly once', () => {
    expect(fixtureTags).toEqual(elementTags);
    expect(fixtureTags.size).toBe(Object.keys(SSR_FIXTURE_MANIFEST).length);
  });

  it('point at existing component entries', () => {
    for (const fixture of Object.values(SSR_FIXTURE_MANIFEST)) {
      expect(componentEntryExists(fixture.entry), fixture.entry).toBe(true);
      for (const entry of fixture.entries ?? []) {
        expect(componentEntryExists(entry), entry).toBe(true);
      }
    }
  });
});
