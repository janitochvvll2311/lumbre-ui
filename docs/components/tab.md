# Tab

Status: **beta**.

`<lm-tab>` is a tab trigger inside [`lm-tabs`](./tabs.md). The parent owns roving tabindex, selection and `aria-controls` wiring; the tab renders its label and reflected state.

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
  <lm-panel slot="panel" name="account"><p>Signed in as Ada.</p></lm-panel>
  <lm-panel slot="panel" name="security"><p>Two-factor authentication is enabled.</p></lm-panel>
</lm-tabs>
```

With icon, actions and closable state:

```html
<lm-tabs>
  <lm-tab name="inbox" closable>
    <lm-icon slot="icon" name="check"></lm-icon>
    Inbox
    <lm-badge slot="actions">4</lm-badge>
  </lm-tab>
  <lm-panel slot="panel" name="inbox"><p>Messages.</p></lm-panel>
</lm-tabs>
```

## API

### Attributes and properties

| Attribute     | Property     | Type      | Default | Description                                  |
| ------------- | ------------ | --------- | ------- | -------------------------------------------- |
| `name`        | `name`       | `string`  | `""`    | Identifier matched with a panel name         |
| `label`       | `label`      | `string`  | `""`    | Fallback label when the slot is empty        |
| `selected`    | `selected`   | `boolean` | `false` | Selected state                               |
| `disabled`    | `disabled`   | `boolean` | `false` | Prevents selection and focus navigation      |
| `closable`    | `closable`   | `boolean` | `false` | Shows a close affordance                     |
| `drag-handle` | `dragHandle` | `boolean` | `false` | Shows the reorder handle in reorderable tabs |
| `controls`    | `controls`   | `string`  | `""`    | Controlled panel id, managed by tabs         |

### Events

| Event      | Description                                          |
| ---------- | ---------------------------------------------------- |
| `lm-close` | Fired when a closable tab is closed. Detail: `name`. |

### Slots

| Slot        | Description                        |
| ----------- | ---------------------------------- |
| _(default)_ | Tab label content                  |
| `icon`      | Icon or media before the label     |
| `actions`   | Badges or controls after the label |

### Parts

`base`, `icon`, `actions`, `close`, `drag-handle`.

### CSS custom properties

- `--lm-tab-color`
- `--lm-tab-selected-color`
- `--lm-tab-indicator`
- `--lm-tab-padding`
- `--lm-tab-gap`

## Accessibility

- The host is the focusable tab with role `tab` managed by `lm-tabs`.
- Arrow keys, Home and End move focus and selection through the parent.
- `aria-selected`, `aria-controls` and `tabindex` are kept in sync by `lm-tabs`.

## Related

- [Tabs](./tabs.md)
- [API guidelines](../api-guidelines.md)
