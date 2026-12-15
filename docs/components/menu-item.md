# Menu item

Status: **beta**.

`<lm-menu-item>` is one row of an [`lm-menu`](./menu.md). With `href` it renders a link; without it renders a button. A nested `lm-menu` in the `submenu` slot turns it into a submenu trigger.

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
  <lm-menu-item>Archive</lm-menu-item>
  <lm-menu-item disabled>Delete</lm-menu-item>
</lm-menu>
```

Submenu:

```html
<lm-menu>
  <lm-button slot="trigger" variant="outline">More</lm-button>
  <lm-menu-item>
    Settings
    <lm-menu slot="submenu" placement="right-start">
      <lm-menu-item href="/settings/profile">Profile</lm-menu-item>
      <lm-menu-item href="/settings/security">Security</lm-menu-item>
    </lm-menu>
  </lm-menu-item>
</lm-menu>
```

## API

### Attributes and properties

| Attribute  | Property   | Type      | Default | Description                                     |
| ---------- | ---------- | --------- | ------- | ----------------------------------------------- |
| `href`     | `href`     | `string`  | `""`    | Destination when the item is a link             |
| `target`   | `target`   | `string`  | `""`    | Link target                                     |
| `disabled` | `disabled` | `boolean` | `false` | Prevents activation and focus navigation        |
| `active`   | `active`   | `boolean` | `false` | Whether this is the active roving-tabindex item |
| `expanded` | `expanded` | `boolean` | `false` | Whether the submenu is open                     |

### Slots

| Slot        | Description                |
| ----------- | -------------------------- |
| _(default)_ | Item label                 |
| `submenu`   | A nested `lm-menu` element |

### Parts

| Part        | Description            |
| ----------- | ---------------------- |
| `link`      | The link or button row |
| `indicator` | The submenu indicator  |

### CSS custom properties

- `--lm-menu-item-color`
- `--lm-menu-item-disabled-color`
- `--lm-menu-item-hover-bg`
- `--lm-menu-item-padding`

## Accessibility

- Link items render native anchors; action items render native buttons.
- The parent menu manages arrow keys, roving tabindex and the geometric safe loop for submenus.
- Disabled items are skipped by keyboard navigation.

## Related

- [Menu](./menu.md)
- [API guidelines](../api-guidelines.md)
