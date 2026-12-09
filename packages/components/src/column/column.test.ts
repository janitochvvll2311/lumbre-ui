import { afterEach, describe, expect, it } from 'vitest';
import './column.js';
import type { LmColumn } from './column.js';

function createColumn(): LmColumn {
  const column = document.createElement('lm-column') as LmColumn;
  document.body.append(column);
  return column;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-column', () => {
  it('exposes defaults and renders a slot', async () => {
    const column = createColumn();
    await column.updateComplete;

    expect(column.gap).toBe('md');
    expect(column.align).toBe('stretch');
    expect(column.justify).toBe('start');
    expect(column.container).toBe('inline-size');
    expect(column.shadowRoot?.querySelector('slot')).not.toBeNull();
  });

  it('reflects spacing and alignment attributes', async () => {
    const column = createColumn();
    column.gap = 'xl';
    column.align = 'center';
    column.justify = 'between';
    await column.updateComplete;

    expect(column.getAttribute('gap')).toBe('xl');
    expect(column.getAttribute('align')).toBe('center');
    expect(column.getAttribute('justify')).toBe('between');
  });
});
