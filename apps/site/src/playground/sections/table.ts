// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/table';
import type { LmSelect, LmTable } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="table">
      <h2>Table</h2>
      <lm-table id="demo-table" caption="Team" striped sticky-header></lm-table>
    </section>

    <section class="section" data-page="table">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="table-rows" label="Rows" value="5">
          <option value="2">2 rows</option>
          <option value="5">5 rows</option>
        </lm-select>
        <lm-select id="table-sortable" label="Sortable headers" value="yes">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="table-sort" label="Sort" value="">
          <option value="">None</option>
          <option value="name:asc">Name ↑</option>
          <option value="name:desc">Name ↓</option>
          <option value="role:asc">Role ↑</option>
          <option value="role:desc">Role ↓</option>
        </lm-select>
        <lm-select id="table-striped" label="Striped" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="table-dense" label="Dense" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="table-sticky" label="Sticky header" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="table-state" label="State" value="rows">
          <option value="rows">Rows</option>
          <option value="empty">Empty state</option>
        </lm-select>
        <lm-select id="table-render" label="Name cell" value="plain">
          <option value="plain">Plain text</option>
          <option value="strong">Bold renderer</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); max-block-size: 14rem">
        <lm-table id="table-demo" caption="Team"></lm-table>
      </div>
      <p id="table-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

const TABLE_PEOPLE: ReadonlyArray<{ name: string; role: string }> = [
  { name: 'Ada Lovelace', role: 'Engineer' },
  { name: 'Grace Hopper', role: 'Admiral' },
  { name: 'Alan Turing', role: 'Engineer' },
  { name: 'Katherine Johnson', role: 'Mathematician' },
  { name: 'Radia Perlman', role: 'Engineer' },
];

export function setup(): void {
  const tableDemo = document.querySelector<LmTable>('#table-demo');
  const tableRows = document.querySelector<LmSelect>('#table-rows');
  const tableSortable = document.querySelector<LmSelect>('#table-sortable');
  const tableSort = document.querySelector<LmSelect>('#table-sort');
  const tableStriped = document.querySelector<LmSelect>('#table-striped');
  const tableDense = document.querySelector<LmSelect>('#table-dense');
  const tableSticky = document.querySelector<LmSelect>('#table-sticky');
  const tableState = document.querySelector<LmSelect>('#table-state');
  const tableRender = document.querySelector<LmSelect>('#table-render');
  const tableStatus = document.querySelector<HTMLElement>('#table-status');

  function updateTableDemo(): void {
    if (!tableDemo) return;
    const sortable = tableSortable?.value === 'yes';
    const sort = (tableSort?.value || '').split(':');
    const key = sort[0] as 'name' | 'role' | undefined;
    const direction = (sort[1] ?? '') as 'asc' | 'desc' | '';
    const empty = tableState?.value === 'empty';
    const rows = empty
      ? []
      : TABLE_PEOPLE.slice(0, Number(tableRows?.value || 5)).map((person) => ({ ...person }));
    if (key && direction) {
      rows.sort((a, b) => a[key].localeCompare(b[key]) * (direction === 'desc' ? -1 : 1));
    }
    tableDemo.columns = [
      {
        key: 'name',
        label: 'Name',
        sortable,
        render:
          tableRender?.value === 'strong'
            ? (value: unknown) => {
                const strong = document.createElement('strong');
                strong.textContent = String(value ?? '');
                return strong;
              }
            : undefined,
      },
      { key: 'role', label: 'Role', sortable },
    ];
    tableDemo.rows = rows;
    tableDemo.emptyText = 'No members';
    tableDemo.sortKey = key ?? '';
    tableDemo.sortDirection = direction;
    tableDemo.striped = tableStriped?.value === 'yes';
    tableDemo.dense = tableDense?.value === 'yes';
    tableDemo.stickyHeader = tableSticky?.value === 'yes';
    if (tableStatus) {
      tableStatus.textContent = `${empty ? 'empty state' : `${rows.length} rows`} · ${
        sortable ? 'sortable headers' : 'static headers'
      } · ${key ? `${key} ${direction}` : 'unsorted'} · ${tableDemo.striped ? 'striped' : 'plain'} · ${
        tableDemo.dense ? 'dense' : 'comfortable'
      } · ${tableDemo.stickyHeader ? 'sticky header' : 'normal header'} · ${
        tableRender?.value === 'strong' ? 'bold name cells' : 'plain name cells'
      }`;
    }
  }

  for (const select of [
    tableRows,
    tableSortable,
    tableSort,
    tableStriped,
    tableDense,
    tableSticky,
    tableState,
    tableRender,
  ]) {
    select?.addEventListener('lm-change', updateTableDemo);
  }
  updateTableDemo();

  tableDemo?.addEventListener('lm-sort', (event) => {
    const detail = (event as CustomEvent<{ key: string; direction: string }>).detail;
    if (tableSort) {
      tableSort.value = detail.direction ? `${detail.key}:${detail.direction}` : '';
    }
    updateTableDemo();
  });

  const demoTable = document.querySelector<LmTable>('#demo-table');
  if (demoTable) {
    demoTable.columns = [
      { key: 'name', label: 'Name', sortable: true },
      { key: 'role', label: 'Role' },
      { key: 'status', label: 'Status', align: 'end' },
    ];
    demoTable.rows = [
      { name: 'Ada Lovelace', role: 'Engineer', status: 'Active' },
      { name: 'Grace Hopper', role: 'Admiral', status: 'Active' },
      { name: 'Alan Turing', role: 'Researcher', status: 'Away' },
    ];
  }
}
