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

  <lm-tab-panel slot="panel" name="account">
    <p>Signed in as Ada.</p>
  </lm-tab-panel>
  <lm-tab-panel slot="panel" name="security">
    <p>Two-factor authentication is enabled.</p>
  </lm-tab-panel>
  <lm-tab-panel slot="panel" name="billing">
    <p>Billing is unavailable.</p>
  </lm-tab-panel>
</lm-tabs>
```

Listen for changes:

```ts
tabs.addEventListener('lm-change', (event) => {
  const { name, previous } = event.detail;
  loadPanel(name, previous);
});
```

Lazy panel:

```html
<lm-tab-panel slot="panel" name="reports" lazy>
  <template>
    <heavy-chart></heavy-chart>
  </template>
</lm-tab-panel>
```

The template content stays inert until the panel is selected for the first time. Then it is cloned once and kept mounted while the tabs live. This avoids upgrading custom elements, fetching data or running layout for offscreen panels.

## API

### Attributes and properties

| Element        | Attribute  | Property   | Type      | Default | Description                          |
| -------------- | ---------- | ---------- | --------- | ------- | ------------------------------------ |
| `lm-tabs`      | `selected` | `selected` | `string`  | `""`    | Selected tab name                    |
| `lm-tabs`      | `label`    | `label`    | `string`  | `""`    | Accessible tab-list name             |
| `lm-tab`       | `name`     | `name`     | `string`  | `""`    | Matches a panel name                 |
| `lm-tab`       | `disabled` | `disabled` | `boolean` | `false` | Prevents selection and focus         |
| `lm-tab-panel` | `name`     | `name`     | `string`  | `""`    | Matches a tab name                   |
| `lm-tab-panel` | `lazy`     | `lazy`     | `boolean` | `false` | Defers content until first selection |

When `selected` is empty or invalid, the first enabled tab is selected. The read-only `tabs` and `panels` properties expose direct children.

### Methods

| Element   | Method         | Description           |
| --------- | -------------- | --------------------- |
| `lm-tabs` | `select(name)` | Selects a tab by name |

### Slots

| Element        | Slot    | Description             |
| -------------- | ------- | ----------------------- |
| `lm-tabs`      | —       | `lm-tab` elements       |
| `lm-tabs`      | `panel` | `lm-tab-panel` elements |
| `lm-tab`       | —       | Tab label               |
| `lm-tab-panel` | —       | Panel content           |

### Parts

| Element        | Part      | Description             |
| -------------- | --------- | ----------------------- |
| `lm-tabs`      | `tablist` | The horizontal scroller |
| `lm-tabs`      | `panels`  | The panel wrapper       |
| `lm-tab`       | `base`    | The tab surface         |
| `lm-tab-panel` | `base`    | The panel surface       |

### Events

| Element   | Event       | Detail               |
| --------- | ----------- | -------------------- |
| `lm-tabs` | `lm-change` | `{ name, previous }` |

### CSS custom properties

| Property                  | Description              |
| ------------------------- | ------------------------ |
| `--lm-tabs-gap`           | Space between tabs       |
| `--lm-tabs-border`        | Bottom border color      |
| `--lm-tab-padding`        | Tab padding              |
| `--lm-tab-color`          | Tab text color           |
| `--lm-tab-selected-color` | Selected tab color       |
| `--lm-tab-indicator`      | Selected indicator color |
| `--lm-tab-panel-padding`  | Panel padding            |

## Accessibility

- The tab list is a `tablist` landmark with `aria-label`; the default label is localized.
- Tabs use `role="tab"`, `aria-selected` and `aria-controls`; panels use `role="tabpanel"` and `aria-labelledby`.
- Roving tabindex keeps one tab in the tab order.
- Left/Right (RTL aware), Home and End move focus and select automatically.
- Disabled tabs are skipped by arrow navigation.
- Panels are hidden with `hidden` and receive focus with Tab.
- The tab list scrolls horizontally on narrow containers and never wraps.
- Lazy panels render only after first activation; their template content is not in the accessibility tree before that.

## Related

- [Accordion](./accordion.md)
- [Breadcrumb](./breadcrumb.md)
- [Accessibility](../accessibility.md)
