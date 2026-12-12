# Table ↔ cards recipe

Status: **guide**. This recipe implements the responsive switch named in the
[responsive contract](../responsive.md#8-adaptive-presentations) and
[ADR 0003](../adr/0003-presentaciones-adaptativas.md). It is a composition
recipe: `lm-table` does not expose a `presentation` or `mobile` mode.

## 1. When to switch

Use a table when people need to compare several fields across rows: prices,
dates, statuses or totals. Use cards when a row no longer reads as a row and
each record needs its own title, summary and actions.

Do not switch only because the window is narrow. A small table with two or three
columns can stay a table and use its `scroll` part. Switch when the comparison
stops being useful and the columns would turn into a cramped grid.

The switch is a **mode** decision controlled by the inherited `data-viewport`
attribute, not by `window.innerWidth` and not by a component prop. On mobile,
show cards. On tablet and desktop, show the table. If a narrow panel on desktop
must behave like a phone, pin `data-viewport="mobile"` on that subtree.

Do not turn the table into a dialog, a drawer or a horizontal carousel. The
recipe keeps both presentations in the document and switches them with CSS.

## 2. One source of truth

Both presentations must come from the same row array and the same formatting
helpers. Keep the data model independent from the presentation:

```ts
type Member = {
  id: string;
  name: string;
  role: string;
  status: string;
  statusTone: 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
};

const columns: TableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'role', label: 'Role' },
  { key: 'status', label: 'Status' },
];
```

- Give every row a stable `id` so keys and selection survive sorting and
  pagination.
- Format values once. If the table uses `lm-format-date` or a custom renderer,
  the card must use the same formatter, not a second implementation.
- Keep sorting, filtering, pagination and selection state in the host. The table
  and the cards are two renderers of that state, not two applications.
- Derive card labels from the column labels. If a column has no meaningful place
  in a card, document why instead of hiding the field silently.

## 3. Markup and CSS switch

Render both views and let the inherited mode reveal one of them. This keeps the
server and client markup identical, so hydration does not have to replace the
table with cards.

```html
<section class="team-directory" aria-labelledby="team-heading">
  <h2 id="team-heading">Team</h2>

  <div class="toolbar">
    <lm-select id="member-sort" label="Sort by" value="name">
      <lm-option value="name">Name</lm-option>
      <lm-option value="role">Role</lm-option>
      <lm-option value="status">Status</lm-option>
    </lm-select>
  </div>

  <div class="table-view">
    <lm-table caption="Team" striped></lm-table>
  </div>

  <div class="cards-view" role="list" aria-label="Team">
    <!-- lm-card elements, one per row -->
  </div>
</section>
```

```css
.cards-view {
  display: none;
}

[data-viewport='mobile'] .table-view {
  display: none;
}

[data-viewport='mobile'] .cards-view {
  display: block;
}
```

`display: none` removes the inactive view from layout, the accessibility tree and
the tab order. Do not use `visibility: hidden` or `aria-hidden="true"` for the
inactive view when it contains links, buttons or form controls: those elements
would stay focusable.

If the wrapper uses shadow DOM, put `data-viewport` on the host (for example with
`ViewportController({ reflect: true })`) and scope the selectors with
`:host([data-viewport='mobile'])`. The rule is the same: one inherited mode, one
CSS switch.

The app frame must publish `data-viewport` before first paint; see the
[viewport contract](../responsive.md#1-contract). Without it, the table is the
default view until the mode is known.

## 4. Lit renderers

The table reads `columns` and `rows` as properties. The cards use the same rows
and the same sort state:

```lit
import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { TableColumn } from '@lumbre-ui/components/table';

const columns: TableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'role', label: 'Role' },
  { key: 'status', label: 'Status' },
];

const table = (members: Member[]) => html`
  <lm-table caption="Team" .columns=${columns} .rows=${members} striped></lm-table>
`;

const cards = (members: Member[]) => html`
  <lm-grid role="list" aria-label="Team" min="18rem" gap="md">
    ${repeat(
      members,
      (member) => member.id,
      (member) => html`
        <lm-card role="listitem">
          <h3 slot="header">${member.name}</h3>
          <p>${member.role}</p>
          <lm-badge slot="footer" tone=${member.statusTone}>${member.status}</lm-badge>
        </lm-card>
      `,
    )}
  </lm-grid>
`;
```

`lm-card` does not add landmark or heading semantics, so the card supplies its
own heading and the grid supplies the list role. `lm-grid` adds no semantics of
its own; `role="list"`, `role="listitem"` and `aria-label` make the set readable
as one group.

If you keep sortable table headers instead of a shared sort control, mirror the
controlled sort state in a mobile-only control. Do not implement sorting twice:
both views must call the same host handler and update the same `sort-key` and
`sort-direction` state.

## 5. Accessibility

- Keep the page heading outside both views. Do not repeat the same heading in
  the table and in the card list.
- Give the table a `caption` and the card list an `aria-label` with the same
  name. A screen reader user should hear the same collection in either mode.
- Use one heading level consistently inside cards. If the page heading is `h2`,
  each card title is an `h3`.
- Actions in cards must be real links or buttons. If the whole card is
  clickable, wrap it in one link or button instead of adding a click handler to
  the surface.
- Include the row context in repeated action labels. For example, use
  “View Ada Lovelace” rather than five identical “View” links.
- If a mode change hides the view that contains focus, move focus to the visible
  view's heading (`tabindex="-1"`) or to the equivalent control. Subscribe to
  `ViewportController` for this case; it is the only script the switch needs.
- Keep empty, loading and error states shared. Show the same message in both
  views, or render the state outside the switch.

## 6. Server rendering and first paint

- Render both views on the server. The CSS mode hides the inactive one.
- Put `data-viewport` and `data-viewport-mode` in the initial HTML. For `auto`,
  set the effective mode from an inline `<head>` script before first paint.
- Do not read `window.innerWidth` during render and do not choose a different
  tag or structure on the server.
- Paginate large data sets. Rendering both views doubles the DOM; pagination,
  virtualization or a documented row cap keeps the cost predictable.
- Do not add a client-only “mobile table” replacement that hydrates into a
  different tree. That breaks the SSR contract in [SSR](../ssr.md).

## 7. Testing

Test both presentations from the same fixture and pin the mode explicitly:

```ts
await page.locator('html').evaluate((el) => {
  el.setAttribute('data-viewport', 'mobile');
});
```

- Desktop and tablet show the table; mobile shows the cards.
- The inactive view is `display: none` and is absent from the accessibility tree
  and tab order.
- Sorting and filtering survive the switch and update both views from the same
  state.
- Keyboard traversal reaches every card action and the shared sort control.
- Focus is not lost when the mode changes while focus is inside the hidden view.
- `expectAxeClean()` passes in desktop and mobile.
- The SSR snapshot contains both views and the expected `data-viewport`.

## 8. Checklist

- [ ] One row model with stable `id`s.
- [ ] One set of columns and formatting helpers.
- [ ] Sorting, filtering and pagination owned by the host.
- [ ] Both views rendered from the same data.
- [ ] One CSS switch driven by `data-viewport`, not `@media` or `innerWidth`.
- [ ] Inactive view removed with `display: none`.
- [ ] Matching accessible names for the table caption and card list.
- [ ] Card headings, landmarks and action labels are correct.
- [ ] Tested in desktop, tablet, mobile and RTL.
- [ ] No modal, drawer or carousel added for the switch.

## Related

- [Responsive](../responsive.md)
- [SSR](../ssr.md)
- [Accessibility](../accessibility.md)
- [Table](../components/table.md)
- [Card](../components/card.md)
- [Grid](../components/grid.md)
