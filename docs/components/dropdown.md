# Dropdown

Status: **experimental**.

`<lm-dropdown>` is an anchored single-select list of rich options. It opens from a trigger, supports pointer and keyboard selection, closes on Escape or outside interaction, and adapts between a popover and a modal sheet with `presentation`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/dropdown';
import '@lumbre-ui/components/option';
```

## Examples

```html
<lm-dropdown>
  <lm-button slot="trigger">Actions</lm-button>
  <lm-option value="edit">Edit</lm-option>
  <lm-option value="duplicate">Duplicate</lm-option>
  <lm-option value="delete" disabled>Delete</lm-option>
</lm-dropdown>
```

Rich options:

```html
<lm-dropdown aria-label="Account">
  <lm-button slot="trigger" variant="ghost">Account</lm-button>
  <lm-option value="ada">
    <img slot="media" src="/avatars/ada.png" alt="" />
    <span slot="label">Ada Lovelace</span>
    <span slot="description">ada@example.com</span>
  </lm-option>
</lm-dropdown>
```

Adaptive presentation:

```html
<lm-dropdown presentation="auto" placement="bottom-end">
  <lm-button slot="trigger">View</lm-button>
  <lm-option value="grid">Grid</lm-option>
  <lm-option value="list">List</lm-option>
</lm-dropdown>
```

`auto` follows the inherited viewport mode: mobile uses a sheet, desktop and tablet use a popover. Set `sheetMinWidth` on the controller to opt into a container breakpoint.

## API

### Attributes and properties

| Attribute      | Property       | Type                       | Default        | Description                                            |
| -------------- | -------------- | -------------------------- | -------------- | ------------------------------------------------------ |
| `value`        | `value`        | `string`                   | `""`           | Selected option value                                  |
| `open`         | `open`         | `boolean`                  | `false`        | Whether the listbox is open                            |
| `presentation` | `presentation` | `auto \| popover \| sheet` | `auto`         | Presentation request; `data-presentation` is effective |
| `placement`    | `placement`    | `FloatingPlacement`        | `bottom-start` | Preferred popover placement                            |
| `disabled`     | `disabled`     | `boolean`                  | `false`        | Disables opening and selecting                         |
| `aria-label`   | `ariaLabel`    | `string`                   | `""`           | Accessible name; defaults to the trigger text          |
| `offset`       | `offset`       | `number`                   | `4`            | Gap between trigger and surface, in pixels             |

### Methods

| Method     | Description                          |
| ---------- | ------------------------------------ |
| `show()`   | Opens the dropdown                   |
| `hide()`   | Closes the dropdown                  |
| `toggle()` | Toggles the dropdown                 |
| `focus()`  | Focuses the trigger or active option |

### Slots

| Slot      | Description                                |
| --------- | ------------------------------------------ |
| `trigger` | The element that opens the dropdown        |
| default   | Options (`lm-option` or native `<option>`) |

### Parts

| Part       | Description                                                 |
| ---------- | ----------------------------------------------------------- |
| `surface`  | The floating surface                                        |
| `listbox`  | The option list                                             |
| `sheet`    | The sheet dialog when the effective presentation is `sheet` |
| `backdrop` | The modal backdrop in the sheet presentation                |

`trigger` and `option` are not exposed as parts: the trigger is consumer-owned content and options are slotted `lm-option` elements, so they keep their own `::part` API.

### Events

| Event       | Detail                                      |
| ----------- | ------------------------------------------- |
| `lm-change` | `{ value }` when the selected value changes |
| `lm-open`   | `{ presentation }` when the dropdown opens  |
| `lm-close`  | `{ presentation }` when the dropdown closes |

### CSS custom properties

| Property                       | Description           |
| ------------------------------ | --------------------- |
| `--lm-dropdown-surface-bg`     | Surface background    |
| `--lm-dropdown-surface-fg`     | Surface text color    |
| `--lm-dropdown-surface-radius` | Surface corner radius |
| `--lm-dropdown-max-block`      | Maximum panel height  |
| `--lm-dropdown-z`              | Surface z-index       |

## Accessibility

- The trigger gets `aria-haspopup="listbox"` and `aria-expanded`.
- When the trigger is a delegating host such as `lm-button`, those attributes are applied to the element that actually receives focus.
- The open panel uses `role="listbox"`; options receive `role="option"` and `aria-selected`.
- Keyboard: `ArrowDown`/`ArrowUp`, `Home`/`End`, `Enter`/`Space`, `Escape`, `Tab` and typeahead.
- Disabled options are skipped by keyboard navigation and are not selectable.
- The sheet presentation uses `role="dialog"`, `aria-modal`, focus trapping and scroll lock.
- Use `aria-label` when the trigger text does not name the option set.

## Related

- [Option](./option.md)
- [Button](./button.md)
- [Accessibility](../accessibility.md)
