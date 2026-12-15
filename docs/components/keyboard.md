# Keyboard

Status: **experimental**.

`<lm-keyboard>` is an interactive on-screen keyboard for touch, kiosk and
assistive use cases. Keys are declared with `<lm-keyboard-key>`; the keyboard
coordinates a single tab stop, arrow navigation and a unified input event. It
does not emulate an operating-system keyboard or insert text anywhere by
itself; consumers react to `lm-key-input`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/keyboard';
```

## Examples

```html
<lm-keyboard label="Numeric keypad">
  <lm-keyboard-key value="1" label="1"></lm-keyboard-key>
  <lm-keyboard-key value="2" label="2"></lm-keyboard-key>
  <lm-keyboard-key value="3" label="3"></lm-keyboard-key>
  <lm-keyboard-key value="delete" label="Del"></lm-keyboard-key>
</lm-keyboard>
```

```ts
keyboard.addEventListener('lm-key-input', (event) => {
  input.value += event.detail.value;
});
```

Toggle keys keep their own pressed state:

```html
<lm-keyboard-key value="shift" label="Shift" toggle></lm-keyboard-key>
```

Layout comes from CSS; keys wrap by default. Use `::part(base)` or a grid on
the host to build rows.

## API

### `lm-keyboard`

| Attribute | Property | Type     | Default | Description                  |
| --------- | -------- | -------- | ------- | ---------------------------- |
| `label`   | `label`  | `string` | `""`    | Accessible name of the group |

- `keys` returns the enabled keys in DOM order.
- `focus()` focuses the active key or the first enabled one.
- Emits `lm-key-input` with `{ value, pressed? }` when a key is activated.

Parts: `base`. Role: `group` with a localized accessible name.

### `lm-keyboard-key`

| Attribute  | Property   | Type      | Default | Description                        |
| ---------- | ---------- | --------- | ------- | ---------------------------------- |
| `value`    | `value`    | `string`  | `""`    | Value emitted by the key           |
| `label`    | `label`    | `string`  | `""`    | Visible label; defaults to `value` |
| `disabled` | `disabled` | `boolean` | `false` | Disables activation and focus      |
| `toggle`   | `toggle`   | `boolean` | `false` | Turns the key into a toggle button |
| `pressed`  | `pressed`  | `boolean` | `false` | Current toggle state               |

- `focus()` moves focus to the inner button.
- Emits `lm-key-press` with `{ value, pressed? }`.

Parts: `base` (the button), `label`.

## Behavior

- Arrow keys move between enabled keys in DOM order and wrap around; Home and
  End jump to the first and last enabled key.
- The keyboard keeps one tab stop; the active key is `tabindex="0"` and the rest
  are `-1`, so Tab leaves the keyboard instead of walking every key.
- Disabled keys are skipped by the roving focus and cannot be activated.
- Enter and Space activate a focused key because keys are native buttons.
- The space key shows a localized "Space" label when no label is set.

## Accessibility

- The container is a labelled `group`; keys are real buttons with visible focus.
- Toggle keys expose `aria-pressed`.
- Labels default to the emitted value; set `label` for glyphs, space and
  destructive actions.
- State is never conveyed by color alone: pressed and disabled styles also change
  the border and opacity.
- The default group name and the Space key label are localized through `msg()`
  (for example `Teclado` and `Espacio` in Spanish).
- Keys wrap with flex layout and use logical properties, so RTL and narrow
  viewports keep every key reachable.
- Forced-colors mode keeps key borders, focus rings, pressed state and disabled
  labels visible with system `ButtonText`, `Highlight`, `HighlightText` and
  `GrayText` colors.
- The keyboard has no animations or transitions, so reduced motion needs no
  override.

## Related

- [Input](./input.md)
- [Button](./button.md)
