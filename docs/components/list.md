# List

Status: **experimental**.

`<lm-list>` is a vertical list of `<lm-option>` elements with optional single
or multiple selection and roving keyboard focus.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/list';
```

## Examples

Plain list:

```html
<lm-list label="Recent files">
  <lm-option value="a">Report.pdf</lm-option>
  <lm-option value="b">Budget.xlsx</lm-option>
</lm-list>
```

Single selection:

```html
<lm-list selection-mode="single" value="inbox" label="Folders">
  <lm-option value="inbox">Inbox</lm-option>
  <lm-option value="sent">Sent</lm-option>
  <lm-option value="archive" disabled>Archive</lm-option>
</lm-list>
```

Multiple selection with media and description:

```html
<lm-list selection-mode="multiple">
  <lm-option value="ada">
    <lm-icon slot="media" name="user"></lm-icon>
    <span slot="label">Ada Lovelace</span>
    <span slot="description">Engineering</span>
  </lm-option>
</lm-list>
```

## API

### `lm-list`

| Attribute        | Property        | Type                         | Default | Description                   |
| ---------------- | --------------- | ---------------------------- | ------- | ----------------------------- |
| `selection-mode` | `selectionMode` | `none \| single \| multiple` | `none`  | Selection behavior            |
| `value`          | `value`         | `string`                     | `""`    | Selected value in single mode |
| `label`          | `label`         | `string`                     | `""`    | Accessible list name          |

Methods:

| Method                     | Description                         |
| -------------------------- | ----------------------------------- |
| `select(value, selected?)` | Selects or toggles an item by value |
| `selectedValues`           | Selected values in DOM order        |

Events:

| Event       | Detail              | Description       |
| ----------- | ------------------- | ----------------- |
| `lm-change` | `{ value, values }` | Selection changed |

Parts: `scroll` (themed scroll container) and `base` (listbox/list wrapper).

### `lm-option`

`lm-option` is the shared row item used by `lm-list` and `lm-select`. The
selection state is managed by the parent.

| Attribute  | Property   | Type      | Default | Description          |
| ---------- | ---------- | --------- | ------- | -------------------- |
| `value`    | `value`    | `string`  | `""`    | Item value           |
| `label`    | `label`    | `string`  | `""`    | Accessible label     |
| `disabled` | `disabled` | `boolean` | `false` | Disables interaction |
| `selected` | `selected` | `boolean` | `false` | Selected state       |

Slots: default, `media`, `label`, `description`.

Parts: `base`, `media`, `content`.

### CSS custom properties

| Property                | Description         |
| ----------------------- | ------------------- |
| `--lm-option-min-block` | Minimum item height |
| `--lm-option-gap`       | Media/text gap      |
| `--lm-item-bg-selected` | Selected background |
| `--lm-item-bg-hover`    | Hover background    |

## Accessibility

- Selectable lists use `role="listbox"` and items use `role="option"`.
- Plain lists use `role="list"` and `role="listitem"`.
- The selected or first enabled item owns the tab stop.
- Arrow keys, Home and End move focus; Enter and Space select.
- Typing a printable character jumps to the next item whose label starts with
  that text. Repeating the same character cycles through matching items and
  the buffer clears after 500 ms. Typeahead moves focus without changing the
  selection.
- Disabled items are skipped by keyboard navigation.

## Related

- [Option](./option.md)
- [Menu](./menu.md)
