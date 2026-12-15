# Toast

Status: **experimental**.

`<lm-toast>` is a fixed region that queues and announces toast notifications. Each toast auto-dismisses after a delay, pauses while hovered or focused, and exposes `role="status"` or `role="alert"` depending on its tone.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/toast';
```

## Examples

```html
<lm-toast id="toasts" position="bottom-end"></lm-toast>

<lm-button id="save">Save</lm-button>

<script>
  const toasts = document.querySelector('#toasts');
  document.querySelector('#save').addEventListener('click', () => {
    toasts.show({ message: 'Changes saved.', tone: 'success' });
  });
</script>
```

With an action:

```ts
toasts.show({
  message: 'Conversation archived.',
  tone: 'neutral',
  action: {
    label: 'Undo',
    onSelect: () => restoreConversation(),
  },
});
```

Persistent toast:

```ts
toasts.show({ message: 'Connection lost.', tone: 'danger', duration: 0 });
```

Rich content:

```ts
const strong = document.createElement('strong');
strong.textContent = 'Deploy finished';
const link = document.createElement('a');
link.href = '/deploys/42';
link.textContent = 'View logs';

toasts.show({ content: [strong, ' · ', link], tone: 'success', duration: 0 });
```

`content` accepts a node, a text string or a list of both. Empty content (`[]` or `''`) is ignored and the plain `message` is still shown. Links and buttons inside the toast are focusable; the auto-dismiss timer pauses while they have focus. For interactive content, prefer `duration: 0` or a longer delay so keyboard users can reach the control.

Direct child links are styled automatically. Links nested inside other elements can use the inheritable `--lm-toast-link-color` custom property.

## API

### Attributes and properties

| Attribute  | Property   | Type                                                                                | Default      | Description                           |
| ---------- | ---------- | ----------------------------------------------------------------------------------- | ------------ | ------------------------------------- |
| `position` | `position` | `top-start \| top-center \| top-end \| bottom-start \| bottom-center \| bottom-end` | `bottom-end` | Region anchor                         |
| `max`      | `max`      | `number`                                                                            | `4`          | Maximum visible toasts; oldest leaves |
| `duration` | `duration` | `number`                                                                            | `5000`       | Default auto-dismiss delay in ms      |
| `label`    | `label`    | `string`                                                                            | `""`         | Accessible region name                |
| —          | `toasts`   | `LmToastItem[]` (read-only)                                                         | `[]`         | Visible toasts, oldest first          |

### Methods

| Method          | Description                          |
| --------------- | ------------------------------------ |
| `show(options)` | Creates a toast and returns its item |
| `dismissAll()`  | Closes every visible toast           |

`show()` accepts a string or a `ToastOptions` object:

| Field         | Type                                      | Description                                        |
| ------------- | ----------------------------------------- | -------------------------------------------------- |
| `message`     | `string`                                  | Plain text body; shown when `content` has no nodes |
| `content`     | `Node \| string \| (Node \| string)[]`    | Arbitrary body content                             |
| `tone`        | `neutral \| success \| warning \| danger` | Semantic tone                                      |
| `duration`    | `number`                                  | Auto-dismiss delay in ms; `0` keeps it open        |
| `dismissible` | `boolean`                                 | Shows the close button                             |
| `action`      | `{ label, onSelect }`                     | Optional single action                             |

The returned `LmToastItem` is the toast element itself, so advanced cases can still append content after `show()`.

### Tones

`neutral`, `success`, `warning` and `danger`. `warning` and `danger` use `role="alert"`; the rest use `role="status"`.

### Events

| Event      | Detail                             |
| ---------- | ---------------------------------- |
| `lm-close` | `{ reason }` for each closed toast |

Reasons: `timeout`, `close`, `action`, `api` or `queue`.

### Parts

| Part     | Description             |
| -------- | ----------------------- |
| `region` | The toast stack wrapper |

### CSS custom properties

| Property                | Description                |
| ----------------------- | -------------------------- |
| `--lm-toast-bg`         | Toast background           |
| `--lm-toast-color`      | Toast text color           |
| `--lm-toast-border`     | Toast border color         |
| `--lm-toast-tone`       | Accent tone color          |
| `--lm-toast-link-color` | Link color in rich content |

## Accessibility

- The region is labelled (`role="region"` with `aria-label`); it does not double-announce.
- Each toast is a live region: `role="status"` or `role="alert"` plus `aria-atomic="true"`.
- Auto-dismiss pauses on pointer hover and keyboard focus.
- `duration="0"` keeps a toast open until dismissal.
- Toasts with links or buttons should use `duration="0"` or a delay long enough for keyboard users to reach the control.
- Safe-area insets are respected on mobile.
- `prefers-reduced-motion` removes the entry animation.
- Close and action controls meet the 44 × 44 minimum target size.
- The region label and close button name are localized through `msg()`
  (`Notificaciones`, `Cerrar` in Spanish) and update with the locale; message,
  action and rich-content copy come from the application.
- Stack positions use logical inline insets/margins and safe-area padding, and
  the region width is capped at `min(24rem, 100vw - 2rem)` so mobile and RTL
  layouts stay inside the viewport.
- Entry animation runs only under `prefers-reduced-motion: no-preference`.
  Forced-colors mode maps borders, indicator, links, action/close controls and
  focus to `CanvasText`, `LinkText` and `Highlight`.

### Toasts inside modals

The region is `position: fixed` in the normal stacking context. To show toasts from an open `lm-dialog` or `lm-drawer`, mount the `<lm-toast>` region inside that dialog; otherwise the modal backdrop paints above it. A region outside a dialog is still correct for non-modal flows.

## Related

- [Dialog](./dialog.md)
- [Button](./button.md)
- [Accessibility](../accessibility.md)
