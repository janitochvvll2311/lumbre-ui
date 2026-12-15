import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLAYGROUND_PAGES } from './registry.js';
import { PLAYGROUND_SECTION_BY_SLUG } from '../docs/component-pages.js';

const NON_COMPONENT_PAGES = new Set(['context-menu', 'primitives', 'reorderable-list', 'router']);

function checkedManualTags(): Set<string> {
  const source = readFileSync(resolve(process.cwd(), 'docs/component-dod.md'), 'utf8');
  return new Set([...source.matchAll(/^- \[x\] `(lm-[^`]+)`/gm)].map((match) => match[1]!));
}

function componentsByPlaygroundSection(): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const [slug, section] of Object.entries(PLAYGROUND_SECTION_BY_SLUG)) {
    const tags = map.get(section) ?? [];
    tags.push(`lm-${slug}`);
    map.set(section, tags);
  }
  return map;
}

describe('standalone playground retirement', () => {
  it('keeps only known non-component demos without a docs component mapping', () => {
    const componentsBySection = componentsByPlaygroundSection();
    const unmapped = PLAYGROUND_PAGES.filter((page) => !componentsBySection.has(page.id)).map(
      (page) => page.id,
    );
    expect(unmapped.sort()).toEqual([...NON_COMPONENT_PAGES].sort());
  });

  it('does not keep a standalone entry whose components completed their manual DoD', () => {
    const checked = checkedManualTags();
    const componentsBySection = componentsByPlaygroundSection();
    const ready = PLAYGROUND_PAGES.filter((page) => {
      const components = componentsBySection.get(page.id) ?? [];
      return components.length > 0 && components.every((tag) => checked.has(tag));
    }).map((page) => page.id);
    expect(
      ready,
      `Remove these entries from PLAYGROUND_GROUPS; their docs pages already embed the playground: ${ready.join(', ')}`,
    ).toEqual([]);
  });
});
