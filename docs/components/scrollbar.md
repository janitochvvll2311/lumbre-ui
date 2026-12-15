# Scrollbar

Status: **experimental**.

`<lm-scrollbar>` is a themed scroll container for overflowing content. It keeps
native scrolling and keyboard behavior, and styles the native scrollbar where
the platform allows it. It is the shared scroller for list, menu, table, tabs,
panel zone, window and time list; overlay surfaces and modal bodies reuse the
same `--lm-scrollbar-*` tokens where a component cannot be nested.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/scrollbar';
```

## Examples

```html
<lm-scrollbar label="Activity log" style="max-block-size: 12rem">
  <p>Entry 1</p>
  <p>Entry 2</p>
  <p>Entry 3</p>
</lm-scrollbar>
```

```css
.activity-scrollbar {
  --lm-scrollbar-size: 0.5rem;
  --lm-scrollbar-track: transparent;
  --lm-scrollbar-thumb: rgb(70 102 224 / 0.45);
  --lm-scrollbar-thumb-hover: rgb(70 102 224 / 0.7);
  --lm-scrollbar-gutter: stable;
}
```

Set a height or max-height on the host to constrain the scroll area:

```html
<lm-scrollbar class="activity-scrollbar" style="block-size: 10rem">
  <long-content></long-content>
</lm-scrollbar>
```

## API

### Attributes and properties

| Attribute | Property    | Type      | Default | Description                              |
| --------- | ----------- | --------- | ------- | ---------------------------------------- |
| `label`   | `label`     | `string`  | `""`    | Accessible name for the scroll region    |
| —         | `focusable` | `boolean` | `true`  | Whether the viewport joins the tab order |

### Slots

| Slot    | Description        |
| ------- | ------------------ |
| default | Scrollable content |

### Methods

- `focus()` focuses the scrolling viewport.
- `scrollToEnd()` scrolls the viewport to the end of its content.

### Parts

| Part       | Description           |
| ---------- | --------------------- |
| `viewport` | The scrolling element |

### CSS custom properties

| Property                     | Description                                          |
| ---------------------------- | ---------------------------------------------------- |
| `--lm-scrollbar-size`        | Scrollbar thickness in Chromium and WebKit           |
| `--lm-scrollbar-track`       | Track color                                          |
| `--lm-scrollbar-thumb`       | Thumb color                                          |
| `--lm-scrollbar-thumb-hover` | Thumb color on hover                                 |
| `--lm-scrollbar-radius`      | Scrollbar radius                                     |
| `--lm-scrollbar-width`       | Firefox `scrollbar-width`: `auto`, `thin` or `none`  |
| `--lm-scrollbar-gutter`      | `scrollbar-gutter`: `auto`, `stable` or `both-edges` |
| `--lm-scrollbar-overscroll`  | Overscroll behavior                                  |

## Platform behavior

- Chromium and WebKit use `::-webkit-scrollbar` pseudo-elements, so
  `--lm-scrollbar-size`, radius and hover styles apply.
- Firefox only supports `scrollbar-width` and `scrollbar-color`. Use
  `--lm-scrollbar-width: thin` or `none`; the exact thickness is browser-defined.
- iOS and macOS may use overlay scrollbars that appear only while scrolling and
  may ignore some colors.
- RTL is native: the scrollbar follows the element's direction.
- Forced-colors mode falls back to system scrollbar colors.

## Accessibility

- The `viewport` is focusable, so keyboard users can scroll with Arrow keys,
  Page Up/Down and Home/End.
- Set `label` when the content does not have a nearby heading that names the
  region.
- Keep interactive children reachable in DOM order; the scroll container does
  not trap focus or change tab order.
- Avoid nested scrollbars unless the inner area is independently scrollable.
- The component has no motion of its own; `forced-colors` falls back to system scrollbar colors.

## Related

- [Tabs](./tabs.md)
- [Menu](./menu.md)
- [Accessibility](../accessibility.md)
