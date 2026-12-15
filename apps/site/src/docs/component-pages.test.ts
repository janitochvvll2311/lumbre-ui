import { describe, expect, it } from 'vitest';
import { components } from './generated/manifest.js';
import { pages } from './generated/docs.js';
import { PLAYGROUND_SECTION_BY_SLUG, injectComponentSlots } from './component-pages.js';
import { COMPONENT_PREVIEWS } from './previews.js';
import { SECTION_LOADERS } from '../playground/loaders.js';

const slugs = components.map((component) => component.tagName.replace(/^lm-/, ''));

describe('unified component pages', () => {
  it('has a documentation page, default preview and playground section for every custom element', () => {
    const pageSlugs = new Set(pages.map((page) => page.slug));

    expect(slugs.filter((slug) => !pageSlugs.has(`components/${slug}`))).toEqual([]);
    expect(slugs.filter((slug) => !COMPONENT_PREVIEWS[slug])).toEqual([]);
    expect(slugs.filter((slug) => !PLAYGROUND_SECTION_BY_SLUG[slug])).toEqual([]);
    expect(
      slugs.filter((slug) => {
        const section = PLAYGROUND_SECTION_BY_SLUG[slug];
        return !section || !SECTION_LOADERS[section];
      }),
    ).toEqual([]);
  });

  it('default previews include the documented custom element', () => {
    const missing = slugs.filter(
      (slug) => !COMPONENT_PREVIEWS[slug]?.markup.includes(`<lm-${slug}`),
    );
    expect(missing).toEqual([]);
  });

  it('injects the default preview after the title and playground before related links', () => {
    const rendered =
      '<h1 id="button">Button</h1><p>Intro</p><h2 id="api">API</h2><h2 id="related">Related</h2><p>Links</p>';
    const result = injectComponentSlots(rendered);

    expect(result.indexOf('data-component-preview')).toBeGreaterThan(result.indexOf('</h1>'));
    expect(result.indexOf('data-component-preview')).toBeLessThan(result.indexOf('<p>Intro</p>'));
    expect(result.indexOf('data-component-playground')).toBeLessThan(
      result.indexOf('<h2 id="related">'),
    );
    expect(result.indexOf('data-component-playground')).toBeGreaterThan(
      result.indexOf('<h2 id="api">'),
    );
  });
});
