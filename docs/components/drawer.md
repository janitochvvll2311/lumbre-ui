# Drawer

Status: **experimental**.

`<lm-drawer>` is a modal panel anchored to a viewport edge. It uses the native `<dialog>` element for top-layer rendering, focus trapping and Escape handling, and restores focus to the trigger when closed.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/drawer';
```

## Examples

```html
<lm-button id="open">Filters</lm-button>

<lm-drawer id="drawer" label="Filters" placement="end">
  <lm-switch label="Only active"></lm-switch>
  <lm-button slot="footer" variant="ghost">Cancel</lm-button>
  <lm-button slot="footer">Apply</lm-button>
</lm-drawer>

<script>
  const drawer = document.querySelector('#drawer');
  document.querySelector('#open').addEventListener('click', () => drawer.show());
</script>
```

Sizes and edges:

```html
<lm-drawer placement="start" size="sm" label="Navigation">...</lm-drawer>
<lm-drawer placement="bottom" label="Details">...</lm-drawer>
```

`placement="bottom"` is the single bottom-sheet primitive: the surface grows with its content up to `--lm-drawer-max-block` (85dvh by default). `size` only applies to `start` and `end` placements.

## API

### Attributes and properties

| Attribute     | Property      | Type                            | Default | Description                                    |
| ------------- | ------------- | ------------------------------- | ------- | ---------------------------------------------- |
| `open`        | `open`        | `boolean`                       | `false` | Whether the drawer is open                     |
| `placement`   | `placement`   | `start \| end \| top \| bottom` | `end`   | Viewport edge                                  |
| `size`        | `size`        | `sm \| md \| lg`                | `md`    | Width for `start`/`end`; ignored on top/bottom |
| `label`       | `label`       | `string`                        | `""`    | Accessible name when no header slot            |
| `dismissible` | `dismissible` | `boolean`                       | `true`  | Allows Escape, backdrop and close              |

### Methods

| Method   | Description       |
| -------- | ----------------- |
| `show()` | Opens the drawer  |
| `hide()` | Closes the drawer |

### Slots

| Slot     | Description                                   |
| -------- | --------------------------------------------- |
| default  | Drawer body                                   |
| `header` | Header content; takes precedence over `label` |
| `footer` | Footer actions                                |

### Parts

| Part     | Description               |
| -------- | ------------------------- |
| `dialog` | The native dialog surface |
| `header` | The header wrapper        |
| `title`  | The title element         |
| `close`  | The close button          |
| `body`   | The body wrapper          |
| `footer` | The footer wrapper        |

### Events

| Event             | Detail                              |
| ----------------- | ----------------------------------- |
| `lm-open`         | `{ placement, size }` when it opens |
| `lm-before-close` | `{ reason }`; cancelable            |
| `lm-close`        | `{ reason }` when it closes         |

Reasons: `escape`, `backdrop`, `close` (button) or `api` (`hide()`/`open=false`).

### CSS custom properties

| Property                | Description                                  |
| ----------------------- | -------------------------------------------- |
| `--lm-drawer-size`      | Width for `start`/`end` placements           |
| `--lm-drawer-max-block` | Maximum height for `top`/`bottom` placements |
| `--lm-drawer-radius`    | Radius for `top`/`bottom` placements         |
| `--lm-modal-backdrop`   | Backdrop color                               |

## Accessibility

- Native `<dialog>` with `showModal()`: top layer, inert background and focus trap.
- Focus returns to the element that opened the drawer.
- Escape, the backdrop and the close button emit `lm-before-close` first.
- Body scroll is locked while open.
- Use `label` or `header` content so the drawer has an accessible name.
- The close button label is localized through `msg()` (`Cerrar` in Spanish) and
  updates when the locale changes; drawer titles/content are application
  provided.
- Edge placement uses logical inline insets and borders, so start/end mirror in
  RTL; inline size is capped at `92vw` and bottom/top drawers respect the max
  block height on mobile.
- Slide animations run only under `prefers-reduced-motion: no-preference`;
  forced-colors mode maps dialog borders and close focus to `CanvasText` and
  `Highlight`.

## Related

- [Dialog](./dialog.md)
- [Button](./button.md)
- [Accessibility](../accessibility.md)
