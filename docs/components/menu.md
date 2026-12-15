# Menu

Status: **experimental**.

`<lm-menu>` is a navigation menu with an adaptive popover/sheet surface and nested submenus. Hover transitions between an item and its submenu use `SafeTriangleGesture` with a 50 ms grace.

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

Nested menus keep popover anchoring on desktop. When the root menu resolves to
`sheet`, nested levels render inline inside the same sheet instead of opening
another floating surface.

## Mobile navigation

- Tapping an item with a submenu replaces the sheet content with that submenu.
- A back button with the parent item label returns to the previous level.
- The back row stays visible while the nested view scrolls.
- Arrow Left and Escape also go back one level.
- Selecting a leaf item closes the whole sheet.
- The previous level stays mounted; the current view is the only one exposed to
  assistive technology.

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

| Element        | Part                | Description        |
| -------------- | ------------------- | ------------------ |
| `lm-menu`      | `surface`           | Floating surface   |
| `lm-menu`      | `menu`              | Menu container     |
| `lm-menu`      | `scroll`            | Themed scroller    |
| `lm-menu`      | `sheet`             | Sheet panel        |
| `lm-menu`      | `backdrop`          | Sheet backdrop     |
| `lm-menu`      | `navigation`        | Inline nested view |
| `lm-menu`      | `navigation-header` | Back row           |
| `lm-menu`      | `navigation-title`  | Parent item title  |
| `lm-menu`      | `back`              | Back button        |
| `lm-menu-item` | `link`              | Link or button row |
| `lm-menu-item` | `indicator`         | Submenu indicator  |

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
- In sheet navigation, Arrow Left and Escape go back one level before closing the sheet.
- Escape and outside clicks close the menu; focus returns to the trigger.
- While the pointer is over an item with a submenu, that submenu stays open on desktop.
- After the pointer leaves the trigger, there is a 50 ms grace period. Crossing sibling items during it does not switch or close the submenu.
- The safe loop between the pointer origin and the submenu surface keeps it open beyond the grace while the pointer travels towards it; leaving the loop closes it.
- Sheet presentation traps focus and uses the modal backdrop.
- Layout and submenu placement use logical properties; RTL contexts keep the
  surface inside the viewport and readable.
- The surface has no transition when `prefers-reduced-motion: reduce`, and
  `forced-colors` keeps item outlines and menu borders visible.
- Menu labels and back actions are localized through `msg()`; no user-facing
  copy is hardcoded.

## Related

- [Button](./button.md)
- [Accessibility](../accessibility.md)
