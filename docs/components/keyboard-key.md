# Keyboard key

Status: **experimental**.

`<lm-keyboard-key>` is a focusable key inside an [`lm-keyboard`](./keyboard.md). It emits `lm-key-press` when clicked or activated with Enter or Space.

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
  <lm-keyboard-key value="shift" label="Shift" toggle></lm-keyboard-key>
  <lm-keyboard-key value="delete" label="Del"></lm-keyboard-key>
</lm-keyboard>
```

## API

### Attributes and properties

| Attribute  | Property   | Type      | Default | Description                                             |
| ---------- | ---------- | --------- | ------- | ------------------------------------------------------- |
| `value`    | `value`    | `string`  | `""`    | Value emitted by the key                                |
| `label`    | `label`    | `string`  | `""`    | Visible label; defaults to `value`                      |
| `toggle`   | `toggle`   | `boolean` | `false` | Turns the key into a toggle button that flips `pressed` |
| `pressed`  | `pressed`  | `boolean` | `false` | Current toggle state                                    |
| `disabled` | `disabled` | `boolean` | `false` | Disables activation and focus                           |
| `tabindex` | `tabIndex` | `number`  | `-1`    | Tab stop managed by the parent keyboard                 |

### Events

| Event          | Description                                          |
| -------------- | ---------------------------------------------------- |
| `lm-key-press` | Fired when activated. Detail: `{ value, pressed? }`. |

### Parts

| Part    | Description       |
| ------- | ----------------- |
| `base`  | Button surface    |
| `label` | Visible key label |

## Accessibility

- Renders a native `<button>`; Enter, Space and click activate it.
- The parent `lm-keyboard` manages roving tabindex and arrow-key navigation.
- `pressed` is exposed through `aria-pressed` on toggle keys.

## Related

- [Keyboard](./keyboard.md)
- [API guidelines](../api-guidelines.md)
