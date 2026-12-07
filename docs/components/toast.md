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

`show()` accepts a string or `{ message, tone, duration, dismissible, action }`.

The returned `LmToastItem` is the toast element itself, so extra content can be appended after `show()`.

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

| Property            | Description        |
| ------------------- | ------------------ |
| `--lm-toast-bg`     | Toast background   |
| `--lm-toast-color`  | Toast text color   |
| `--lm-toast-border` | Toast border color |
| `--lm-toast-tone`   | Accent tone color  |

## Accessibility

- The region is labelled (`role="region"` with `aria-label`); it does not double-announce.
- Each toast is a live region: `role="status"` or `role="alert"` plus `aria-atomic="true"`.
- Auto-dismiss pauses on pointer hover and keyboard focus.
- `duration="0"` keeps a toast open until dismissal.
- Safe-area insets are respected on mobile.
- `prefers-reduced-motion` removes the entry animation.
- Close and action controls meet the 44 × 44 minimum target size.

### Toasts inside modals

The region is `position: fixed` in the normal stacking context. To show toasts from an open `lm-dialog` or `lm-drawer`, mount the `<lm-toast>` region inside that dialog; otherwise the modal backdrop paints above it. A region outside a dialog is still correct for non-modal flows.

## Related

- [Dialog](./dialog.md)
- [Button](./button.md)
- [Accessibility](../accessibility.md)
