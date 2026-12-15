# Tooltip

Status: **experimental**.

`<lm-tooltip>` shows a short, non-modal description anchored to its trigger. It opens on hover and focus by default, supports touch via `trigger="click"`, and uses `role="tooltip"` while exposing its text as the accessible description of the trigger.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/tooltip';
```

## Examples

```html
<lm-tooltip content="Copies the link">
  <lm-button variant="ghost">Copy</lm-button>
</lm-tooltip>
```

Placement and delays:

```html
<lm-tooltip content="Saved" placement="bottom" open-delay="300" close-delay="150">
  <span>Status</span>
</lm-tooltip>
```

Touch trigger:

```html
<lm-tooltip content="More information" trigger="click">
  <lm-button variant="ghost">Info</lm-button>
</lm-tooltip>
```

Rich content:

```html
<lm-tooltip>
  <lm-button variant="ghost">Details</lm-button>
  <span slot="content"><strong>Saved</strong> at 10:42</span>
</lm-tooltip>
```

## API

### Attributes and properties

| Attribute     | Property     | Type                                | Default | Description                        |
| ------------- | ------------ | ----------------------------------- | ------- | ---------------------------------- |
| `content`     | `content`    | `string`                            | `""`    | Plain-text content                 |
| `trigger`     | `trigger`    | `hover \| focus \| click \| manual` | `hover` | Interaction that opens the tooltip |
| `open-delay`  | `openDelay`  | `number`                            | `150`   | Delay before opening (ms)          |
| `close-delay` | `closeDelay` | `number`                            | `100`   | Delay before closing (ms)          |
| `placement`   | `placement`  | `FloatingPlacement`                 | `top`   | Preferred placement                |
| `disabled`    | `disabled`   | `boolean`                           | `false` | Disables the tooltip               |
| `open`        | `open`       | `boolean`                           | `false` | Controls visibility                |

### Methods

| Method     | Description         |
| ---------- | ------------------- |
| `show()`   | Opens the tooltip   |
| `hide()`   | Closes the tooltip  |
| `toggle()` | Toggles the tooltip |

### Slots

| Slot      | Description                                   |
| --------- | --------------------------------------------- |
| default   | The trigger element                           |
| `content` | Rich content; takes precedence over `content` |

### Parts

| Part      | Description     |
| --------- | --------------- |
| `tooltip` | Tooltip surface |

### CSS custom properties

| Property              | Description          |
| --------------------- | -------------------- |
| `--lm-tooltip-bg`     | Tooltip background   |
| `--lm-tooltip-color`  | Tooltip text color   |
| `--lm-tooltip-border` | Tooltip border color |

## Accessibility

- The tooltip has `role="tooltip"`.
- While open, the trigger receives the tooltip text as its accessible description. Existing descriptions are preserved.
- When the trigger is a delegating host such as `lm-button`, the description is applied to the element that actually receives focus, crossing the shadow boundary with ARIA element reflection when needed.
- Focus opens the tooltip; leaving focus or the pointer closes it after `close-delay`.
- With `trigger="click"`, pressing outside the trigger or the tooltip closes it.
- Use `trigger="manual"` when the application owns the visibility.
- Do not put interactive controls inside a tooltip.
- The component has no built-in copy; tooltip content and trigger labels come
  from the application and are localized there.
- Content wraps with `overflow-wrap: anywhere` and a max inline size of `18rem`,
  while the shared floating surface uses logical insets and viewport-bounded
  sizes to stay inside narrow RTL/LTR mobile viewports.
- Entry animation runs only under `prefers-reduced-motion: no-preference`;
  forced-colors mode draws a `CanvasText` border around the surface. The
  tooltip itself is non-focusable; focus stays on the trigger.

## Related

- [Button](./button.md)
- [Accessibility](../accessibility.md)
