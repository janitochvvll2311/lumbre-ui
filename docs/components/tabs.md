# Tabs

Status: **beta**.

`<lm-tabs>` is a horizontal tab set with roving tabindex and associated panels. Tabs and panels connect by `name`, and the tab list scrolls horizontally instead of wrapping or becoming a dropdown.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/tabs';
```

## Examples

```html
<lm-tabs selected="account">
  <lm-tab name="account">Account</lm-tab>
  <lm-tab name="security">Security</lm-tab>
  <lm-tab name="billing" disabled>Billing</lm-tab>

  <lm-panel slot="panel" name="account">
    <p>Signed in as Ada.</p>
  </lm-panel>
  <lm-panel slot="panel" name="security">
    <p>Two-factor authentication is enabled.</p>
  </lm-panel>
  <lm-panel slot="panel" name="billing">
    <p>Billing is unavailable.</p>
  </lm-panel>
</lm-tabs>
```

Listen for changes:

```ts
tabs.addEventListener('lm-change', (event) => {
  const { name, previous } = event.detail;
  loadPanel(name, previous);
});
```

Tab labels accept arbitrary content through the default slot:

```html
<lm-tab name="inbox">
  <lm-icon name="inbox"></lm-icon>
  <span>Inbox</span>
  <lm-badge tone="primary" pill>4</lm-badge>
</lm-tab>
```

Closable tabs show a close affordance and emit `lm-close`; the consumer removes the tab and its panel:

```html
<lm-tab name="draft" closable>Draft</lm-tab>
```

```ts
tabs.addEventListener('lm-close', (event) => {
  const { name } = event.detail;
  tabs.tabs.find((tab) => tab.name === name)?.remove();
  tabs.panels.find((panel) => panel.name === name)?.remove();
});
```

With `reorderable`, tabs can be dragged with the pointer or moved with Alt+Left/Right. The component moves the matching panel and emits `lm-reorder` with `{ name, from, to }`. The dragged tab tracks the pointer directly while the rest animate into their new positions with a short FLIP transition; `prefers-reduced-motion` disables it. Dragging near either edge auto-scrolls the tab strip so a tab can travel across a long list. Each tab shows a drag handle (`part="drag-handle"`) with `touch-action: none`, so touch users can start the gesture without scrolling the tab list.

`lm-tabs` stays the standalone tab primitive and the source of arbitrary tab
content. Panel zones render their own tablist with the shared `TabsController`
and generate `lm-tab` triggers from each panel's `heading`, `icon` and
`closable` attributes. In a zone, the panel's `header`, `icon` and `actions`
slot content is adopted into the tab and restored when the panel moves to a
stack or another zone, so rich headings survive layout changes.

```html
<lm-tabs reorderable>…</lm-tabs>
```

Lazy panel:

```html
<lm-panel slot="panel" name="reports" lazy>
  <template>
    <heavy-chart></heavy-chart>
  </template>
</lm-panel>
```

The template content stays inert until the panel is selected for the first time. Then it is cloned once and kept mounted while the tabs live. This avoids upgrading custom elements, fetching data or running layout for offscreen panels.

## Dynamic tabs

Dynamic tabs use the same component. Add, remove or reorder `lm-tab` and `lm-panel` light DOM children; `lm-tabs` re-syncs through its slots and keeps matching by `name`.

```ts
const tab = document.createElement('lm-tab');
tab.name = 'reports';
tab.textContent = 'Reports';

const panel = document.createElement('lm-panel');
panel.slot = 'panel';
panel.name = 'reports';
panel.textContent = 'Report content';

tabs.append(tab, panel);
tabs.select('reports');
```

- Removing the selected tab falls back to the first enabled tab.
- Reordering tabs preserves the selected name.
- Keep names unique; the name is the stable relation between tab and panel.
- For large or async content, combine dynamic panels with `lazy` and a `<template>`.
- No separate component is needed: the slot-driven sync already supports dynamic collections.

## API

### Attributes and properties

| Element    | Attribute     | Property      | Type      | Default | Description                           |
| ---------- | ------------- | ------------- | --------- | ------- | ------------------------------------- |
| `lm-tabs`  | `selected`    | `selected`    | `string`  | `""`    | Selected tab name                     |
| `lm-tabs`  | `label`       | `label`       | `string`  | `""`    | Accessible tab-list name              |
| `lm-tabs`  | `reorderable` | `reorderable` | `boolean` | `false` | Enables drag and Alt+Arrow reordering |
| `lm-tab`   | `name`        | `name`        | `string`  | `""`    | Matches a panel name                  |
| `lm-tab`   | `label`       | `label`       | `string`  | `""`    | Default label when the slot is empty  |
| `lm-tab`   | `disabled`    | `disabled`    | `boolean` | `false` | Prevents selection and focus          |
| `lm-tab`   | `closable`    | `closable`    | `boolean` | `false` | Shows close and enables Delete        |
| `lm-panel` | `name`        | `name`        | `string`  | `""`    | Matches a tab name                    |
| `lm-panel` | `lazy`        | `lazy`        | `boolean` | `false` | Defers content until first selection  |

When `selected` is empty or invalid, the first enabled tab is selected. The read-only `tabs` and `panels` properties expose direct children.

### Methods

| Element   | Method         | Description           |
| --------- | -------------- | --------------------- |
| `lm-tabs` | `select(name)` | Selects a tab by name |

### Slots

| Element    | Slot      | Description         |
| ---------- | --------- | ------------------- |
| `lm-tabs`  | —         | `lm-tab` elements   |
| `lm-tabs`  | `panel`   | `lm-panel` elements |
| `lm-tab`   | —         | Tab label           |
| `lm-tab`   | `icon`    | Icon or media       |
| `lm-tab`   | `actions` | Badges or status    |
| `lm-panel` | —         | Panel content       |

### Parts

| Element    | Part            | Description                                   |
| ---------- | --------------- | --------------------------------------------- |
| `lm-tabs`  | `tablist`       | The themed horizontal scroller (lm-scrollbar) |
| `lm-tabs`  | `tablist-track` | The focusable tab row                         |
| `lm-tabs`  | `panels`        | The panel wrapper                             |
| `lm-tab`   | `base`          | The tab surface                               |
| `lm-tab`   | `drag-handle`   | The reorder grip handle                       |
| `lm-tab`   | `icon`          | The icon wrapper                              |
| `lm-tab`   | `actions`       | The actions wrapper                           |
| `lm-tab`   | `close`         | The close affordance                          |
| `lm-panel` | `base`          | The panel surface                             |

### Events

| Element   | Event        | Detail               |
| --------- | ------------ | -------------------- |
| `lm-tabs` | `lm-change`  | `{ name, previous }` |
| `lm-tabs` | `lm-reorder` | `{ name, from, to }` |
| `lm-tab`  | `lm-close`   | `{ name }`           |

### CSS custom properties

| Property                  | Description              |
| ------------------------- | ------------------------ |
| `--lm-tabs-gap`           | Space between tabs       |
| `--lm-tabs-border`        | Bottom border color      |
| `--lm-tab-gap`            | Space inside a tab       |
| `--lm-tab-padding`        | Tab padding              |
| `--lm-tab-color`          | Tab text color           |
| `--lm-tab-selected-color` | Selected tab color       |
| `--lm-tab-indicator`      | Selected indicator color |
| `--lm-panel-padding`      | Panel padding            |

## Accessibility

- The tab list is a `tablist` landmark with `aria-label`; the default label is localized.
- Tabs use `role="tab"`, `aria-selected` and `aria-controls`; panels use `role="tabpanel"` and `aria-labelledby`.
- Roving tabindex keeps one tab in the tab order.
- Left/Right (RTL aware), Home and End move focus and select automatically.
- Disabled tabs are skipped by arrow navigation.
- Panels are hidden with `hidden` and receive focus with Tab.
- The tab list scrolls horizontally on narrow containers and never wraps.
- Lazy panels render only after first activation; their template content is not in the accessibility tree before that.
- Tabs accept arbitrary inline content; keep a clear text label so the tab keeps an accessible name. Use the `icon` and `actions` slots for media and badges around that label.
- Panel zones adopt the panel's rich header nodes into the tab. Interactive actions stay operable and never start a drag.
- Closable tabs close with Delete or Backspace; move focus to another tab after removing it.
- Reorderable tabs support pointer drag and Alt+Left/Right; the matching panel moves with the tab.
- `lm-panel` works standalone; in tab mode its header is hidden and `lm-tabs` owns the trigger, role and selection.
- The default tab list label is localized through `msg()` (`Pestañas` in Spanish)
  and updates with the locale; tab and panel labels come from the application.
- The strip scrolls horizontally with logical scroll behavior, keeping long tab
  sets inside narrow and RTL containers instead of wrapping.
- FLIP drag/reorder transitions are disabled when reduced motion is preferred.
  Forced-colors mode maps focus, selected indicators, disabled tabs and close
  controls to `Highlight`, `HighlightText`, `GrayText` and `CanvasText`.

## Related

- [Accordion](./accordion.md)
- [Breadcrumb](./breadcrumb.md)
- [Panel](./panel.md)
- [Accessibility](../accessibility.md)
