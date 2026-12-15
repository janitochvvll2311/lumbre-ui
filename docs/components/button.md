# Button

Status: **beta**.

`<lm-button>` is a button for actions, navigation and form submission. It renders a native `<button>` in its shadow root and delegates focus and clicks to it.

## Installation

```bash
bun add @lumbre-ui/components @lumbre-ui/core lit
```

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/button';
```

## Examples

```html
<lm-button>Save</lm-button>
<lm-button variant="outline" tone="danger">Delete</lm-button>
<lm-button variant="ghost" size="sm">Cancel</lm-button>
<lm-button loading>Saving…</lm-button>
```

With icons:

```html
<lm-button>
  <span slot="icon-start" aria-hidden="true">+</span>
  Add account
</lm-button>
```

Form submission:

```html
<form>
  <lm-button type="submit" name="intent" value="save">Save</lm-button>
  <lm-button type="reset" variant="ghost">Reset</lm-button>
</form>
```

## API

### Attributes and properties

| Attribute    | Property    | Type                                                 | Default   | Description                            |
| ------------ | ----------- | ---------------------------------------------------- | --------- | -------------------------------------- |
| `variant`    | `variant`   | `solid \| outline \| ghost \| plain`                 | `solid`   | Visual structure                       |
| `tone`       | `tone`      | `neutral \| primary \| success \| warning \| danger` | `primary` | Semantic intent                        |
| `size`       | `size`      | `sm \| md \| lg`                                     | `md`      | Control size                           |
| `disabled`   | `disabled`  | `boolean`                                            | `false`   | Disables interaction                   |
| `loading`    | `loading`   | `boolean`                                            | `false`   | Shows a spinner and blocks interaction |
| `type`       | `type`      | `button \| submit \| reset`                          | `button`  | Native form behavior                   |
| `name`       | `name`      | `string`                                             | `""`      | Form field name                        |
| `value`      | `value`     | `string`                                             | `""`      | Form field value                       |
| `aria-label` | `ariaLabel` | `string`                                             | `""`      | Accessible name for icon-only buttons  |

Boolean attributes are presence-based. The attribute is the initial value; the property is the live state.

### Events

| Event   | Description                                  |
| ------- | -------------------------------------------- |
| `click` | Native click event. Bubbles and is composed. |

### Slots

| Slot         | Description           |
| ------------ | --------------------- |
| default      | Button label          |
| `icon-start` | Icon before the label |
| `icon-end`   | Icon after the label  |

### Parts

| Part         | Description                     |
| ------------ | ------------------------------- |
| `base`       | Native `<button>`               |
| `label`      | Wrapper around the default slot |
| `spinner`    | Loading indicator               |
| `icon-start` | Start icon slot                 |
| `icon-end`   | End icon slot                   |

### CSS custom properties

| Property             | Description      |
| -------------------- | ---------------- |
| `--lm-button-bg`     | Background color |
| `--lm-button-fg`     | Foreground color |
| `--lm-button-border` | Border color     |
| `--lm-button-height` | Control height   |
| `--lm-button-radius` | Border radius    |

Component properties fall back to semantic tokens, so a theme override at the app or brand level is enough.

## Accessibility

- Renders a native `<button>`; Enter and Space activate it.
- `focus()` and `click()` are delegated to the internal button.
- `disabled` sets the native `disabled` attribute.
- `loading` sets `aria-busy="true"` and blocks activation.
- Icon-only buttons must set `aria-label`.
- Focus uses a 2 px ring with a 2 px offset.
- Uses logical properties so icon/label order follows RTL.
- Respects `prefers-reduced-motion` (transitions disabled, spinner slows) and
  `forced-colors` (system border/focus colors).

## Forms

`type="submit"` calls `requestSubmit()` on the associated form. While the component is connected to a form, it keeps a persistent hidden native submit button in sync with its `name`, `value` and disabled state, so both explicit clicks and implicit submission (pressing Enter in a field) include the button as the submitter. The hidden button is removed on `disconnectedCallback` and is recreated when the form association changes via `formAssociatedCallback`.

`type="reset"` resets the form. The component is form-associated and participates in `formDisabledCallback`.

## Theming

```css
[data-lm-brand='acme'] {
  --lm-color-accent: #0b6bcb;
  --lm-radius-md: 0.75rem;
}

lm-button::part(base) {
  text-transform: uppercase;
}
```

## Contract

- Public: attributes, properties, `click`, slots, parts and documented CSS properties.
- Private: shadow DOM structure, class names, controllers and internal attributes.
- The Custom Elements Manifest is generated at `packages/components/custom-elements.json`.

## Related

- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
- [Theming](../theming.md)
