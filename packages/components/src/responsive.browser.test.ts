import { afterEach, describe, expect, it } from 'vitest';
import { resetViewport, setViewport, VIEWPORTS } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import './page-grid/page-grid.js';
import './select/select.js';
import type { LmPageGrid } from './page-grid/page-grid.js';
import type { LmSelect } from './select/select.js';

const EXPECTED = {
  desktop: { columns: 12, gap: '24px', presentation: 'popover' },
  tablet: { columns: 8, gap: '20px', presentation: 'popover' },
  mobile: { columns: 4, gap: '16px', presentation: 'sheet' },
} as const;

function createMain(): HTMLElement {
  const main = document.createElement('main');
  main.style.inlineSize = '1024px';
  document.body.append(main);
  return main;
}

function createSelect(main: HTMLElement): LmSelect {
  const select = document.createElement('lm-select') as LmSelect;
  select.label = 'Plan';
  select.innerHTML = '<option value="a">A</option><option value="b">B</option>';
  main.append(select);
  return select;
}

function createPageGrid(main: HTMLElement): LmPageGrid {
  const grid = document.createElement('lm-page-grid') as LmPageGrid;
  grid.append(document.createElement('section'), document.createElement('section'));
  main.append(grid);
  return grid;
}

function columnCount(element: HTMLElement): number {
  return getComputedStyle(element).gridTemplateColumns.split(' ').filter(Boolean).length;
}

afterEach(() => {
  document.body.replaceChildren();
  resetViewport();
});

describe.each(VIEWPORTS)('viewport matrix · %s', (mode) => {
  it('resolves the select presentation', async () => {
    setViewport(mode);
    const select = createSelect(createMain());
    await select.updateComplete;

    expect(select.resolvedPresentation).toBe(EXPECTED[mode].presentation);

    select.click();
    await select.updateComplete;

    if (EXPECTED[mode].presentation === 'sheet') {
      expect(select.shadowRoot?.querySelector('[part~="sheet"]')).not.toBeNull();
      expect(select.shadowRoot?.querySelector('[part~="backdrop"]')).not.toBeNull();
      expect(select.shadowRoot?.querySelector('[part~="popover"]')).toBeNull();
    } else {
      expect(select.shadowRoot?.querySelector('[part~="popover"]')).not.toBeNull();
      expect(select.shadowRoot?.querySelector('[part~="backdrop"]')).toBeNull();
    }
  });

  it('lays out the page grid columns', async () => {
    setViewport(mode);
    const grid = createPageGrid(createMain());
    await grid.updateComplete;

    const styles = getComputedStyle(grid);
    expect(grid.dataset.viewport).toBe(mode);
    expect(columnCount(grid)).toBe(EXPECTED[mode].columns);
    expect(styles.columnGap).toBe(EXPECTED[mode].gap);
    expect(styles.containerType).toBe('inline-size');
  });
});

describe('adaptive presentation', () => {
  it('keeps a popover in a narrow desktop container', async () => {
    setViewport('desktop');
    const narrow = document.createElement('div');
    narrow.style.inlineSize = '320px';
    document.body.append(narrow);
    const select = createSelect(narrow);
    await select.updateComplete;

    expect(select.resolvedPresentation).toBe('popover');

    select.click();
    await select.updateComplete;

    expect(select.shadowRoot?.querySelector('[part~="popover"]')).not.toBeNull();
    expect(select.shadowRoot?.querySelector('[part~="sheet"]')).toBeNull();
  });
});
