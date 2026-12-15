# Dialog

Status: **experimental**.

`<lm-dialog>` is a modal dialog rendered with the native `<dialog>` element. It traps focus, locks document scroll, closes with Escape or the backdrop, and restores focus to the element that opened it.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/dialog';
```

## Examples

```html
<lm-button id="open">Delete account</lm-button>

<lm-dialog id="dialog" label="Delete account">
  <p>This action cannot be undone.</p>
  <lm-button slot="footer" variant="ghost">Cancel</lm-button>
  <lm-button slot="footer" tone="danger">Delete</lm-button>
</lm-dialog>

<script>
  const dialog = document.querySelector('#dialog');
  document.querySelector('#open').addEventListener('click', () => dialog.show());
</script>
```

Custom header and footer:

```html
<lm-dialog>
  <strong slot="header">Edit account</strong>
  <lm-input label="Name" name="name"></lm-input>
  <lm-button slot="footer">Save</lm-button>
</lm-dialog>
```

Layouts:

```html
<lm-dialog layout="task" label="Edit account">...</lm-dialog>
<lm-dialog layout="fullscreen" label="Full screen">...</lm-dialog>
```

For bottom sheets, use [`<lm-drawer placement="bottom">`](./drawer.md).

## Layout

| Layout       | Behavior                                                        |
| ------------ | --------------------------------------------------------------- |
| `dialog`     | Centered decision surface. Never fullscreen.                    |
| `task`       | Larger surface on desktop; fullscreen on mobile or below 40rem. |
| `fullscreen` | Fills the viewport.                                             |

`data-layout` on the host reflects the effective layout.

## API

### Attributes and properties

| Attribute     | Property      | Type                           | Default  | Description                         |
| ------------- | ------------- | ------------------------------ | -------- | ----------------------------------- |
| `open`        | `open`        | `boolean`                      | `false`  | Whether the dialog is open          |
| `layout`      | `layout`      | `dialog \| task \| fullscreen` | `dialog` | Requested layout                    |
| `label`       | `label`       | `string`                       | `""`     | Accessible name when no header slot |
| `dismissible` | `dismissible` | `boolean`                      | `true`   | Allows Escape, backdrop and close   |

### Methods

| Method   | Description       |
| -------- | ----------------- |
| `show()` | Opens the dialog  |
| `hide()` | Closes the dialog |

### Slots

| Slot     | Description                                   |
| -------- | --------------------------------------------- |
| default  | Dialog body                                   |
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

| Event             | Detail                             |
| ----------------- | ---------------------------------- |
| `lm-open`         | `{ layout }` when the dialog opens |
| `lm-before-close` | `{ reason }`; cancelable           |
| `lm-close`        | `{ reason }` when it closes        |

Reasons: `escape`, `backdrop`, `close` (button) or `api` (`hide()`/`open=false`).

### CSS custom properties

| Property                 | Description                       |
| ------------------------ | --------------------------------- |
| `--lm-dialog-max-inline` | Maximum width for `dialog`/`task` |
| `--lm-dialog-max-block`  | Maximum height                    |
| `--lm-modal-backdrop`    | Backdrop color                    |

## Accessibility

- Native `<dialog>` with `showModal()`: top layer, inert background and focus trap.
- `aria-modal="true"` and `aria-labelledby` on the title.
- Focus returns to the element that opened the dialog.
- Escape, the backdrop and the close button emit `lm-before-close` first.
- Body scroll is locked while open, reference-counted for nested overlays.
- Use `label` or `header` content so the dialog has an accessible name.
- The close button label is localized through `msg()` (`Cerrar` in Spanish) and
  updates when the locale changes; titles/body/footer copy is application
  provided.
- `task` resolves to fullscreen on mobile or narrow containers, and logical
  inset/width rules keep dialog/fullscreen layouts inside RTL and small
  viewports; long bodies scroll while the footer stays visible.
- Entry animation runs only under `prefers-reduced-motion: no-preference`;
  forced-colors mode maps dialog borders and close focus to `CanvasText` and
  `Highlight`.

## Related

- [Drawer](./drawer.md)
- [Button](./button.md)
- [Accessibility](../accessibility.md)
