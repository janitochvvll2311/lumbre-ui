# Window

Status: **experimental**.

`<lm-window>` is a non-modal floating window with an optional header, close
action, drag and eight-direction resize. It is positioned in the layout viewport
and clamped inside it.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/window';
```

## Examples

```html
<lm-window id="inspector" heading="Inspector" width="360" height="240">
  <lm-button slot="actions" size="sm" variant="ghost">Pin</lm-button>
  <p>Drag the header to move the window.</p>
  <p>Resize it from any edge or corner.</p>
</lm-window>
```

```ts
const inspector = document.querySelector('lm-window');
inspector.open = true;
```

Headerless window:

```html
<lm-window no-header aria-label="Drawing tools" width="280" height="180">
  <p>Drag the thin top region to move the window.</p>
</lm-window>
```

```html
<lm-window closable="false" resizable="false" heading="Fixed panel">
  <p>No close button and no resize handles.</p>
</lm-window>
```

## API

### Attributes and properties

| Attribute    | Property    | Type      | Default  | Description                                   |
| ------------ | ----------- | --------- | -------- | --------------------------------------------- |
| `open`       | `open`      | `boolean` | `false`  | Shows the window                              |
| `heading`    | `heading`   | `string`  | `""`     | Default header title                          |
| `aria-label` | `label`     | `string`  | `""`     | Accessible name when there is no heading      |
| `closable`   | `closable`  | `boolean` | `true`   | Shows the close button                        |
| `no-header`  | `noHeader`  | `boolean` | `false`  | Hides the header and keeps a thin drag region |
| `movable`    | `movable`   | `boolean` | `true`   | Enables drag and Alt+Arrow movement           |
| `resizable`  | `resizable` | `boolean` | `true`   | Enables edge and corner resizing              |
| `x`          | `x`         | `number`  | centered | Horizontal position in pixels                 |
| `y`          | `y`         | `number`  | centered | Vertical position in pixels                   |
| `width`      | `width`     | `number`  | `480`    | Width in pixels                               |
| `height`     | `height`    | `number`  | `320`    | Height in pixels                              |
| `min-width`  | `minWidth`  | `number`  | `240`    | Minimum width in pixels                       |
| `min-height` | `minHeight` | `number`  | `160`    | Minimum height in pixels                      |

### Methods

| Method     | Description                                |
| ---------- | ------------------------------------------ |
| `center()` | Centers the window in the current viewport |
| `close()`  | Closes the window and emits `lm-close`     |

### Slots

| Slot      | Description                              |
| --------- | ---------------------------------------- |
| default   | Window body                              |
| `header`  | Replaces the default title in the header |
| `actions` | Extra actions before the close button    |

### Parts

| Part          | Description                                                |
| ------------- | ---------------------------------------------------------- |
| `window`      | The window surface                                         |
| `header`      | The draggable header                                       |
| `title`       | The default title                                          |
| `actions`     | Header actions wrapper                                     |
| `close`       | Close button                                               |
| `body`        | Body content wrapper                                       |
| `drag-region` | Top drag region used without header                        |
| `resize-n`    | Resize handles: `n`, `s`, `e`, `w`, `ne`, `nw`, `se`, `sw` |

### Events

| Event       | Detail                    | Description            |
| ----------- | ------------------------- | ---------------------- |
| `lm-close`  | —                         | Close button used      |
| `lm-move`   | `{ x, y }`                | Emitted after dragging |
| `lm-resize` | `{ x, y, width, height }` | Emitted after resizing |

### CSS custom properties

| Property                    | Description        |
| --------------------------- | ------------------ |
| `--lm-window-bg`            | Surface background |
| `--lm-window-fg`            | Text color         |
| `--lm-window-border`        | Border color       |
| `--lm-window-radius`        | Corner radius      |
| `--lm-window-shadow`        | Shadow             |
| `--lm-window-header-height` | Header height      |
| `--lm-window-header-bg`     | Header background  |
| `--lm-window-z`             | Stacking order     |
| `--lm-window-min-inline`    | CSS minimum width  |
| `--lm-window-min-block`     | CSS minimum height |

## Behavior

- The window is `position: fixed` in the layout viewport; drag and resize clamp
  it to an 8 px margin.
- Position and size are controlled properties; `lm-move` and `lm-resize` report
  the committed values after pointerup.
- Header buttons and actions do not start a drag.
- Without a header, a thin `drag-region` at the top remains draggable.
- The close button closes the window; listen to `lm-close` to sync application
  state. Other buttons stay application-owned.

## Accessibility

- The surface uses `role="dialog"` with `aria-modal="false"`; it does not trap
  focus or add a backdrop.
- The header is focusable; Alt+Arrow moves the window by 8 px (Shift: 32 px).
- The close button has an accessible label.
- Provide `heading` or `aria-label` so the dialog has a name.
- Resize handles are pointer affordances with `aria-hidden`; keyboard users
  resize through the application or preset sizes.

## Related

- [Dialog](./dialog.md)
- [Drawer](./drawer.md)
- [Accessibility](../accessibility.md)
