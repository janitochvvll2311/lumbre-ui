import { afterEach, describe, expect, it } from 'vitest';
import './grid.js';
import type { LmGrid } from './grid.js';

function createGrid(): LmGrid {
  const grid = document.createElement('lm-grid') as LmGrid;
  document.body.append(grid);
  return grid;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-grid', () => {
  it('exposes defaults and renders a slot', async () => {
    const grid = createGrid();
    await grid.updateComplete;

    expect(grid.gap).toBe('md');
    expect(grid.align).toBe('stretch');
    expect(grid.container).toBe('inline-size');
    expect(grid.shadowRoot?.querySelector('slot')).not.toBeNull();
  });

  it('maps columns and min to custom properties', async () => {
    const grid = createGrid();
    grid.columns = 3;
    grid.min = '12rem';
    await grid.updateComplete;

    expect(grid.getAttribute('columns')).toBe('3');
    expect(grid.style.getPropertyValue('--lm-grid-columns')).toBe('3');
    expect(grid.style.getPropertyValue('--lm-grid-min')).toBe('12rem');
  });

  it('removes the fixed columns for auto-fitting', async () => {
    const grid = createGrid();
    grid.columns = 2;
    await grid.updateComplete;
    expect(grid.style.getPropertyValue('--lm-grid-columns')).toBe('2');

    grid.columns = 0;
    await grid.updateComplete;
    expect(grid.style.getPropertyValue('--lm-grid-columns')).toBe('');
  });

  it('keeps consumer inline custom properties on update', async () => {
    const grid = createGrid();
    grid.style.setProperty('--lm-grid-min', '18rem');
    await grid.updateComplete;

    expect(grid.style.getPropertyValue('--lm-grid-min')).toBe('18rem');
  });

  it('does not remove a consumer override of a value it wrote earlier', async () => {
    const grid = createGrid();
    grid.min = '18rem';
    await grid.updateComplete;
    expect(grid.style.getPropertyValue('--lm-grid-min')).toBe('18rem');

    grid.style.setProperty('--lm-grid-min', '10rem');
    grid.min = undefined;
    await grid.updateComplete;

    expect(grid.style.getPropertyValue('--lm-grid-min')).toBe('10rem');
  });
});
