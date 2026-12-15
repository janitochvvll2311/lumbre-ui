import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import './row.js';
import type { LmRow } from './row.js';
import { rowStyles } from './row.styles.js';

function createRow(children = 3): LmRow {
  const main = document.createElement('main');
  main.style.inlineSize = '320px';
  const row = document.createElement('lm-row') as LmRow;
  for (let index = 0; index < children; index += 1) {
    const item = document.createElement('span');
    item.textContent = `Item ${index + 1}`;
    row.append(item);
  }
  main.append(row);
  document.body.append(main);
  return row;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-row in the browser', () => {
  it('lays out children in a wrapping row', async () => {
    const row = createRow();
    await row.updateComplete;

    const styles = getComputedStyle(row);
    expect(styles.display).toBe('flex');
    expect(styles.flexWrap).toBe('wrap');
    expect(styles.rowGap).toBe('16px');
    expect(styles.columnGap).toBe('16px');
    expect(styles.alignItems).toBe('center');
    expect(styles.containerType).toBe('inline-size');
  });

  it('applies gap, align and justify from attributes', async () => {
    const row = createRow();
    row.gap = 'sm';
    row.align = 'end';
    row.justify = 'around';
    await row.updateComplete;

    const styles = getComputedStyle(row);
    expect(styles.columnGap).toBe('8px');
    expect(styles.alignItems).toBe('end');
    expect(styles.justifyContent).toBe('space-around');
  });

  it('has no axe violations', async () => {
    const row = createRow();
    await row.updateComplete;

    const results = await axe.run(document.body);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });

  it('supports RTL and mobile widths without adding semantics or motion', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const row = createRow();
    const main = row.parentElement;
    if (main) main.style.inlineSize = '100%';
    await row.updateComplete;

    expect(row.matches(':dir(rtl)')).toBe(true);
    expect(row.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    expect(row.getAttribute('role')).toBeNull();
    expect(row.tabIndex).toBe(-1);

    const styles = rowStyles.cssText;
    expect(styles).toContain('flex-wrap: wrap');
    expect(styles).toContain('container-type: inline-size');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    expect(styles).not.toContain('color:');
  });
});
