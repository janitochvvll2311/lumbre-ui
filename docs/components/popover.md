# Popover

Status: **experimental**.

`<lm-popover>` is a generic anchored surface with dialog semantics. It owns
opening, closing, positioning and the trigger ARIA; the application composes
the content.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/popover';
```

## Examples

```html
<lm-popover>
  <lm-button slot="trigger" variant="outline">Filters</lm-button>
  <form>
    <lm-input label="Search" name="search"></lm-input>
    <lm-button type="submit" size="sm">Apply</lm-button>
  </form>
</lm-popover>
```

Manual control:

```html
<lm-popover id="help" trigger="manual" placement="top">
  <lm-button slot="trigger" variant="ghost">Help</lm-button>
  <p>Keyboard shortcuts are listed in the settings panel.</p>
</lm-popover>

<script>
  const help = document.getElementById('help');
  help.show();
</script>
```

## API

| Attribute      | Property       | Type                       | Default        | Description                          |
| -------------- | -------------- | -------------------------- | -------------- | ------------------------------------ |
| `open`         | `open`         | `boolean`                  | `false`        | Whether the popover is open          |
| `trigger`      | `trigger`      | `click \| manual`          | `click`        | Interaction that toggles the popover |
| `placement`    | `placement`    | `FloatingPlacement`        | `bottom-start` | Preferred placement                  |
| `presentation` | `presentation` | `auto \| popover \| sheet` | `auto`         | Adaptive presentation                |
| `modal`        | `modal`        | `boolean \| undefined`     | `undefined`    | Forces modal behavior                |
| `offset`       | `offset`       | `number`                   | `8`            | Gap between trigger and surface      |
| `disabled`     | `disabled`     | `boolean`                  | `false`        | Prevents opening                     |
| `aria-label`   | `ariaLabel`    | `string`                   | `""`           | Accessible name                      |

Methods: `show(anchor?)`, `hide()`, `toggle(anchor?)`, `reposition()`.

Slots: `trigger`, default.

Parts: `surface`, `dialog`, `backdrop`.

CSS custom properties: `--lm-popover-padding`, `--lm-popover-min-inline`,
`--lm-popover-max-inline`.

Events: `lm-open` and `lm-close`, both with `detail.presentation`.

## Accessibility

- The content is exposed as `role="dialog"` with an accessible name.
- The trigger receives `aria-haspopup="dialog"`, `aria-expanded` and
  `aria-controls` while open.
- Opening moves focus to the first focusable element in the content, falling
  back to the dialog container.
- Escape and outside clicks close it; focus returns to the trigger.
- The sheet presentation is modal and traps focus.
- `forced-colors` and `prefers-reduced-motion` are respected by the shared
  floating styles: surfaces get a `CanvasText` border, and transitions only run
  under `prefers-reduced-motion: no-preference`.
- The fallback dialog name is localized through `msg()` (`Diálogo` in Spanish)
  and updates with the locale; trigger text and `aria-label` are application
  provided.
- The sheet surface uses logical insets and viewport-bounded max sizes, staying
  inside narrow mobile/RTL viewports while trapping focus.

## Related

- [Tooltip](./tooltip.md)
- [Menu](./menu.md)
- [Dialog](./dialog.md)
