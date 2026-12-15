import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './table.js';
import type { LmTable } from './table.js';

function createTable(): LmTable {
  const main = document.createElement('main');
  const table = document.createElement('lm-table') as LmTable;
  table.caption = 'Team';
  table.striped = true;
  table.columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'role', label: 'Role' },
  ];
  table.rows = [
    { name: 'Ada Lovelace', role: 'Engineer' },
    { name: 'Grace Hopper', role: 'Admiral' },
  ];
  main.append(table);
  document.body.append(main);
  return table;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-table in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const table = createTable();
    await table.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await table.updateComplete;
      await expectAxeClean();
    }
  });

  it('renders semantic rows and emits lm-sort from the keyboard', async () => {
    const table = createTable();
    await table.updateComplete;
    const sorts: Array<{ key: string; direction: string }> = [];
    table.addEventListener('lm-sort', (event) => {
      sorts.push((event as CustomEvent<{ key: string; direction: string }>).detail);
    });

    const rows = table.shadowRoot?.querySelectorAll('tbody tr');
    expect(rows?.length).toBe(2);
    expect(rows?.[0]?.textContent).toContain('Ada Lovelace');

    const sort = table.shadowRoot?.querySelector<HTMLButtonElement>('button.sort');
    sort?.focus();
    await userEvent.keyboard('{Enter}');
    expect(sorts[0]).toEqual({ key: 'name', direction: 'asc' });

    table.sortKey = 'name';
    table.sortDirection = 'asc';
    await table.updateComplete;
    sort?.focus();
    await userEvent.keyboard('{Enter}');
    expect(sorts[1]).toEqual({ key: 'name', direction: 'desc' });
  });
});
