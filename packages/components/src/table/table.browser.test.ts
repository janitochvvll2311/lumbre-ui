import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './table.js';
import type { LmTable } from './table.js';
import type { LmScrollbar } from '../scrollbar/scrollbar.js';
import { tableStyles } from './table.styles.js';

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
  document.documentElement.removeAttribute('dir');
  resetViewport();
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

  it('supports RTL, localized defaults, empty states and forced-colors CSS on mobile', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const table = createTable();
    table.caption = '';
    table.rows = [];
    await table.updateComplete;

    const scroll = table.shadowRoot?.querySelector('lm-scrollbar') as LmScrollbar;
    expect(scroll.label).toBe('Tabla');
    expect(table.shadowRoot?.querySelector('tbody .empty')?.textContent).toContain('Sin datos');
    expect(table.matches(':dir(rtl)')).toBe(true);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );

    const styles = tableStyles.cssText;
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    expect(styles).toContain('text-align: start');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
