# Command palette

Status: **experimental**.

`<lm-command-palette>` is a modal, searchable list of commands. It owns the
modal surface, filtering, keyboard navigation and the combobox semantics; the
application owns what each command does.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/command-palette';
```

## Examples

```html
<lm-button id="open-palette">Commands</lm-button>

<lm-command-palette id="palette" label="Command palette">
  <lm-command-item value="home" label="Go home" keywords="start dashboard" shortcut="G H">
    <span slot="description">Jump to the workspace overview.</span>
  </lm-command-item>
  <lm-command-item value="settings" label="Open settings" shortcut="⌘,">
    <span slot="description">Preferences, account and notifications.</span>
  </lm-command-item>
  <lm-command-item value="delete" label="Delete workspace" disabled>
    <span slot="description">Only owners can delete a workspace.</span>
  </lm-command-item>
</lm-command-palette>

<script>
  const palette = document.getElementById('palette');
  document.getElementById('open-palette').addEventListener('click', () => palette.show());
  palette.addEventListener('lm-select', (event) => {
    console.log(event.detail.value, event.detail.label);
  });
</script>
```

Open it programmatically from a keyboard shortcut, for example `Meta+K`.

## API

### `lm-command-palette`

| Attribute     | Property      | Type      | Default | Description                     |
| ------------- | ------------- | --------- | ------- | ------------------------------- |
| `open`        | `open`        | `boolean` | `false` | Whether the palette is open     |
| `query`       | `query`       | `string`  | `""`    | Current search query            |
| `label`       | `label`       | `string`  | `""`    | Dialog and list accessible name |
| `placeholder` | `placeholder` | `string`  | `""`    | Search input placeholder        |

Methods: `show()`, `hide(reason?)`.

Slots: default (`lm-command-item` children).

Parts: `dialog`, `search`, `input`, `listbox`, `empty`.

CSS custom properties: `--lm-command-width`, `--lm-command-max-block`,
`--lm-command-padding`, `--lm-command-bg`, `--lm-command-color`,
`--lm-command-border`, `--lm-command-radius`.

Events:

- `lm-open` when the palette opens.
- `lm-select` with `detail.value` and `detail.label` when a command is chosen.
- `lm-close` with `detail.reason`: `api`, `escape`, `backdrop` or `select`.

### `lm-command-item`

| Attribute  | Property   | Type      | Default | Description                      |
| ---------- | ---------- | --------- | ------- | -------------------------------- |
| `value`    | `value`    | `string`  | `""`    | Command identifier               |
| `label`    | `label`    | `string`  | `""`    | Visible and accessible label     |
| `keywords` | `keywords` | `string`  | `""`    | Extra search terms, not rendered |
| `shortcut` | `shortcut` | `string`  | `""`    | Keyboard hint                    |
| `disabled` | `disabled` | `boolean` | `false` | Skips the item during navigation |

Slots: `media`, `label`, `description`, default.

Parts: `base`, `media`, `content`, `label`, `description`, `shortcut`.

## Accessibility

- The surface is a native modal `<dialog>`, so the background is inert and the
  browser traps focus.
- The search input is a `combobox` with `aria-controls`,
  `aria-autocomplete="list"` and `aria-activedescendant`; focus stays in the
  input while navigating.
- Items are `option` elements with `aria-selected` and, when disabled,
  `aria-disabled`.
- Filtering matches label, keywords and description, ignoring case and
  diacritics.
- Arrow keys cycle through enabled items, Home/End jump, Enter selects and
  Escape closes. Focus returns to the element that opened the palette.
- The empty state is announced when no item matches.
- `prefers-reduced-motion` and `forced-colors` are respected.

## Related

- [Dialog](./dialog.md)
- [List](./list.md)
- [Popover](./popover.md)
