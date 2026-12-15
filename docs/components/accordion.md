# Accordion

Status: **beta**.

`<lm-accordion>` groups native `<lm-details>` disclosures. Single mode keeps
one detail open; `multiple` allows several. Arrow keys, Home and End move focus
between enabled summaries.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/accordion';
```

## Examples

```html
<lm-accordion>
  <lm-details label="Shipping">
    <p>Orders ship in 2–3 business days.</p>
  </lm-details>
  <lm-details label="Returns">
    <p>Return within 30 days.</p>
  </lm-details>
  <lm-details label="Support" disabled>
    <p>Unavailable in this demo.</p>
  </lm-details>
</lm-accordion>
```

Several open at once:

```html
<lm-accordion multiple>
  <lm-details label="Account" open>
    <p>Signed in as Ada.</p>
  </lm-details>
  <lm-details label="Notifications">
    <p>Email and push settings.</p>
  </lm-details>
</lm-accordion>
```

## API

| Element        | Attribute  | Property   | Type      | Default | Description                    |
| -------------- | ---------- | ---------- | --------- | ------- | ------------------------------ |
| `lm-accordion` | `multiple` | `multiple` | `boolean` | `false` | Allows more than one open item |

Slots: default (`lm-details` elements).

Parts: `base`.

CSS custom properties: `--lm-accordion-border`.

## Accessibility

- Uses the native disclosure pattern (`<details>`/`<summary>`).
- Single mode is coordinated by `lm-accordion`; the native `name` attribute is
  not used because each detail lives in its own shadow root.
- The summary is focusable and toggles with Enter or Space.
- Arrow Down/Up and Home/End move focus between enabled summaries.
- The sheet/accordion border and disabled state are styled with tokens.
- The component has no built-in copy; summary labels and content come from the
  application and its `lm-details` children.
- Borders and spacing are logical, and summaries wrap inside narrow RTL/LTR
  containers without overflowing.
- Reduced motion is delegated to `lm-details`, which disables the indicator
  transition. Forced-colors mode maps accordion/detail borders and summary focus
  to `CanvasText` and `Highlight`; spacing stays inside the container.

## Related

- [Details](./details.md)
- [Card](./card.md)
