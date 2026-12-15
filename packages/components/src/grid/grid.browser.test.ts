import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import './grid.js';
import type { LmGrid } from './grid.js';
import { gridStyles } from './grid.styles.js';

function createGrid(children = 6): LmGrid {
  const main = document.createElement('main');
  main.style.inlineSize = '640px';
  const grid = document.createElement('lm-grid') as LmGrid;
  for (let index = 0; index < children; index += 1) {
    const item = document.createElement('div');
    item.textContent = `Item ${index + 1}`;
    grid.append(item);
  }
  main.append(grid);
  document.body.append(main);
  return grid;
}

function columnCount(grid: LmGrid): number {
  return getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-grid in the browser', () => {
  it('fits columns automatically by minimum width', async () => {
    const grid = createGrid();
    await grid.updateComplete;

    const styles = getComputedStyle(grid);
    expect(styles.display).toBe('grid');
    expect(styles.columnGap).toBe('16px');
    expect(styles.containerType).toBe('inline-size');
    expect(columnCount(grid)).toBe(2);
  });

  it('uses a fixed column count when set', async () => {
    const grid = createGrid();
    grid.columns = 3;
    await grid.updateComplete;

    expect(columnCount(grid)).toBe(3);
  });

  it('changes how many columns fit with min', async () => {
    const grid = createGrid();
    grid.min = '12rem';
    await grid.updateComplete;

    expect(columnCount(grid)).toBe(3);
  });

  it('assigns a custom gap', async () => {
    const grid = createGrid();
    grid.gap = 'lg';
    await grid.updateComplete;

    expect(getComputedStyle(grid).columnGap).toBe('24px');
  });

  it('has no axe violations', async () => {
    const grid = createGrid();
    await grid.updateComplete;

    const results = await axe.run(document.body);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });

  it('supports RTL and mobile widths without adding semantics or motion', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const grid = createGrid();
    const main = grid.parentElement;
    if (main) main.style.inlineSize = '100%';
    await grid.updateComplete;

    expect(grid.matches(':dir(rtl)')).toBe(true);
    expect(grid.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    expect(grid.getAttribute('role')).toBeNull();
    expect(grid.tabIndex).toBe(-1);

    const styles = gridStyles.cssText;
    expect(styles).toContain('minmax(min(100%');
    expect(styles).toContain('container-type: inline-size');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    expect(styles).not.toContain('color:');
  });
});
