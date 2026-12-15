import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import './page-grid.js';
import type { LmPageGrid } from './page-grid.js';
import { pageGridStyles } from './page-grid.styles.js';

type Viewport = 'desktop' | 'tablet' | 'mobile';

function createGrid(viewport: Viewport, children = 2): LmPageGrid {
  document.documentElement.dataset.viewport = viewport;
  const main = document.createElement('main');
  main.style.inlineSize = '1024px';
  const grid = document.createElement('lm-page-grid') as LmPageGrid;
  for (let index = 0; index < children; index += 1) {
    const item = document.createElement('section');
    item.textContent = `Section ${index + 1}`;
    grid.append(item);
  }
  main.append(grid);
  document.body.append(main);
  return grid;
}

function columnCount(grid: LmPageGrid): number {
  return getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
}

afterEach(() => {
  document.body.replaceChildren();
  delete document.documentElement.dataset.viewport;
  delete document.documentElement.dataset.viewportMode;
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-page-grid in the browser', () => {
  it('spans direct children across the available columns by default', async () => {
    const grid = createGrid('desktop', 1);
    const item = grid.firstElementChild as HTMLElement;
    await grid.updateComplete;

    const styles = getComputedStyle(item);
    expect(styles.gridColumnStart).toBe('1');
    expect(styles.gridColumnEnd).toBe('-1');
  });

  it('clamps data-span to the column count of each mode', async () => {
    const grid = createGrid('desktop', 1);
    const item = grid.firstElementChild as HTMLElement;
    item.dataset.span = '8';
    await grid.updateComplete;

    expect(getComputedStyle(item).gridColumn).toBe('span 8');

    document.documentElement.dataset.viewport = 'mobile';
    await new Promise((resolve) => setTimeout(resolve, 0));
    await grid.updateComplete;

    expect(grid.dataset.viewport).toBe('mobile');
    expect(getComputedStyle(item).gridColumn).toBe('span 4');
  });

  it('follows a mode pinned on an ancestor', async () => {
    const wrapper = document.createElement('div');
    wrapper.dataset.viewport = 'tablet';
    const grid = document.createElement('lm-page-grid') as LmPageGrid;
    wrapper.append(grid);
    document.body.append(wrapper);
    await grid.updateComplete;

    expect(grid.dataset.viewport).toBe('tablet');
    expect(columnCount(grid)).toBe(8);
  });

  it('honors custom property overrides on an ancestor in tablet and mobile modes', async () => {
    for (const viewport of ['tablet', 'mobile'] as const) {
      document.body.replaceChildren();
      const wrapper = document.createElement('div');
      wrapper.dataset.viewport = viewport;
      wrapper.style.setProperty('--lm-page-columns', '6');
      wrapper.style.setProperty('--lm-page-grid-gap', '10px');
      const grid = document.createElement('lm-page-grid') as LmPageGrid;
      grid.gap = 'lg';
      wrapper.append(grid);
      document.body.append(wrapper);
      await grid.updateComplete;

      expect(grid.dataset.viewport).toBe(viewport);
      expect(columnCount(grid)).toBe(6);
      expect(getComputedStyle(grid).columnGap).toBe('10px');
    }
  });

  it('can opt out of size containment', async () => {
    const grid = createGrid('desktop');
    grid.container = 'none';
    await grid.updateComplete;

    expect(getComputedStyle(grid).containerType).toBe('normal');
  });

  it('applies a custom gap', async () => {
    const grid = createGrid('desktop');
    grid.gap = 'sm';
    await grid.updateComplete;

    expect(getComputedStyle(grid).columnGap).toBe('8px');
  });

  it('has no axe violations', async () => {
    const grid = createGrid('desktop');
    await grid.updateComplete;

    const results = await axe.run(document.body);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });

  it('supports RTL and mobile mode without overflow or motion', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const grid = createGrid('mobile');
    const main = grid.parentElement;
    if (main) main.style.inlineSize = '100%';
    await grid.updateComplete;

    expect(grid.matches(':dir(rtl)')).toBe(true);
    expect(columnCount(grid)).toBe(4);
    expect(grid.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );

    const styles = pageGridStyles.cssText;
    expect(styles).toContain('margin-inline: auto');
    expect(styles).toContain('padding-inline');
    expect(styles).toContain('container-type: inline-size');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    expect(styles).not.toContain('color:');
  });
});
