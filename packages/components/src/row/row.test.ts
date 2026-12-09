import { afterEach, describe, expect, it } from 'vitest';
import './row.js';
import type { LmRow } from './row.js';

function createRow(): LmRow {
  const row = document.createElement('lm-row') as LmRow;
  document.body.append(row);
  return row;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-row', () => {
  it('exposes defaults and renders a slot', async () => {
    const row = createRow();
    await row.updateComplete;

    expect(row.gap).toBe('md');
    expect(row.align).toBe('center');
    expect(row.justify).toBe('start');
    expect(row.container).toBe('inline-size');
    expect(row.shadowRoot?.querySelector('slot')).not.toBeNull();
  });

  it('reflects spacing and alignment attributes', async () => {
    const row = createRow();
    row.gap = 'sm';
    row.align = 'end';
    row.justify = 'around';
    await row.updateComplete;

    expect(row.getAttribute('gap')).toBe('sm');
    expect(row.getAttribute('align')).toBe('end');
    expect(row.getAttribute('justify')).toBe('around');
  });
});
