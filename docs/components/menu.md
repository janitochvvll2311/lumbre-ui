# Menu

Status: **experimental**.

`<lm-menu>` is a navigation menu with an adaptive popover/sheet surface and nested submenus. Hover transitions between an item and its submenu use `SafeTriangleController` with a 50 ms grace.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/menu';
```

## Examples

```html
<lm-menu>
  <lm-button slot="trigger" variant="outline">Actions</lm-button>
  <lm-menu-item href="/profile">Profile</lm-menu-item>
  <lm-menu-item>
    More
    <lm-menu slot="submenu" placement="right-start">
      <lm-menu-item href="/settings">Settings</lm-menu-item>
      <lm-menu-item href="/help">Help</lm-menu-item>
    </lm-menu>
  </lm-menu-item>
  <lm-menu-item disabled>Archive</lm-menu-item>
</lm-menu>
```

## Positioning

- A top-level menu with a `trigger` anchors to it like a dropdown (`bottom-start` by default).
- A nested menu anchors to its parent `lm-menu-item` (`right-start` by default).
- Without a trigger, open a context menu at a point: `menu.show({ x: event.clientX, y: event.clientY })`.
- `placement` changes the preferred side; the floating controller flips it when the surface does not fit.

## API

### Attributes and properties

| Element        | Attribute      | Property       | Type                       | Default        | Description              |
| -------------- | -------------- | -------------- | -------------------------- | -------------- | ------------------------ |
| `lm-menu`      | `open`         | `open`         | `boolean`                  | `false`        | Whether the menu is open |
| `lm-menu`      | `presentation` | `presentation` | `auto \| popover \| sheet` | `auto`         | Requested presentation   |
| `lm-menu`      | `placement`    | `placement`    | floating placement         | `bottom-start` | Preferred placement      |
| `lm-menu`      | `disabled`     | `disabled`     | `boolean`                  | `false`        | Prevents opening         |
| `lm-menu`      | `aria-label`   | `ariaLabel`    | `string`                   | `""`           | Accessible menu name     |
| `lm-menu-item` | `href`         | `href`         | `string`                   | `""`           | Renders a native link    |
| `lm-menu-item` | `target`       | `target`       | `string`                   | `""`           | Link target              |
| `lm-menu-item` | `disabled`     | `disabled`     | `boolean`                  | `false`        | Disables the item        |

Nested menus force `presentation="popover"` and are anchored to their parent item.

### Methods

| Element   | Method     | Description                                                 |
| --------- | ---------- | ----------------------------------------------------------- |
| `lm-menu` | `show()`   | Opens at the trigger, parent item or the given anchor/point |
| `lm-menu` | `hide()`   | Closes the menu                                             |
| `lm-menu` | `toggle()` | Toggles the menu                                            |
| `lm-menu` | `focus()`  | Focuses the active item or trigger                          |

### Slots

| Element        | Slot      | Description                 |
| -------------- | --------- | --------------------------- |
| `lm-menu`      | `trigger` | Element that opens the menu |
| `lm-menu`      | —         | `lm-menu-item` children     |
| `lm-menu-item` | —         | Item label                  |
| `lm-menu-item` | `submenu` | Nested `lm-menu`            |

### Parts

| Element        | Part        | Description        |
| -------------- | ----------- | ------------------ |
| `lm-menu`      | `surface`   | Floating surface   |
| `lm-menu`      | `menu`      | Menu container     |
| `lm-menu`      | `sheet`     | Sheet panel        |
| `lm-menu`      | `backdrop`  | Sheet backdrop     |
| `lm-menu-item` | `link`      | Link or button row |
| `lm-menu-item` | `indicator` | Submenu indicator  |

### Events

| Element   | Event      | Detail             |
| --------- | ---------- | ------------------ |
| `lm-menu` | `lm-open`  | `{ presentation }` |
| `lm-menu` | `lm-close` | `{ presentation }` |

### CSS custom properties

| Property                  | Description           |
| ------------------------- | --------------------- |
| `--lm-menu-bg`            | Surface background    |
| `--lm-menu-color`         | Surface text color    |
| `--lm-menu-radius`        | Corner radius         |
| `--lm-menu-min-inline`    | Minimum width         |
| `--lm-menu-max-block`     | Maximum height        |
| `--lm-menu-item-padding`  | Item padding          |
| `--lm-menu-item-hover-bg` | Item hover background |

## Accessibility

- The surface is a `menu` with menu-item links/buttons.
- The trigger exposes `aria-haspopup="menu"` and `aria-expanded`.
- Arrow Down/Up, Home and End move between enabled items.
- Arrow Right opens a submenu; Arrow Left closes it and returns focus to the parent item.
- Escape and outside clicks close the menu; focus returns to the trigger.
- While the pointer is over an item with a submenu, that submenu stays open.
- After the pointer leaves the trigger, there is a 50 ms grace period. Crossing sibling items during it does not switch or close the submenu.
- The safe loop between the pointer origin and the submenu surface keeps it open beyond the grace while the pointer travels towards it; leaving the loop closes it.
- Sheet presentation traps focus and uses the modal backdrop.

## Related

- [Dropdown](./dropdown.md)
- [Button](./button.md)
- [Accessibility](../accessibility.md)
