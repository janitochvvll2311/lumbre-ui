import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import '@lumbre-ui/tokens/tokens.css';
import './row.js';
import type { LmRow } from './row.js';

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
});
