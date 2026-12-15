# Details

Status: **beta**.

`<lm-details>` is a native disclosure built on `<details>` and `<summary>`. It
can be used standalone or as the child of `lm-accordion`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/details';
```

## Examples

```html
<lm-details label="Shipping">
  <p>Orders ship in 2–3 business days.</p>
</lm-details>
```

Open by default and custom summary:

```html
<lm-details open>
  <strong slot="summary">Account settings</strong>
  <p>Signed in as Ada.</p>
</lm-details>
```

Disabled:

```html
<lm-details label="Support" disabled>
  <p>Unavailable in this demo.</p>
</lm-details>
```

## API

| Attribute            | Property            | Type           | Default | Description                           |
| -------------------- | ------------------- | -------------- | ------- | ------------------------------------- |
| `name`               | `name`              | `string`       | `""`    | Identifier used by coordinators       |
| `open`               | `open`              | `boolean`      | `false` | Whether the disclosure is open        |
| `label`              | `label`             | `string`       | `""`    | Summary fallback when no slot         |
| `disabled`           | `disabled`          | `boolean`      | `false` | Prevents toggling                     |
| `indicator-position` | `indicatorPosition` | `start \| end` | `end`   | Indicator before or after the summary |

Methods: `focusSummary(options?)`.

Slots: default, `summary`.

Parts: `base`, `summary`, `label`, `indicator`, `panel`.

CSS custom properties: `--lm-details-padding`, `--lm-details-border`.

Events: `lm-toggle` with `detail.open`.

## Accessibility

- Built on the native disclosure pattern; the summary is focusable and toggles
  with Enter or Space.
- `disabled` sets `aria-disabled` and removes the summary from the tab order.
- The indicator is decorative and hidden from assistive technology.
- `prefers-reduced-motion` disables the indicator transition.
- The component has no built-in copy; `label`, slotted summary content and panel
  content come from the application.
- The indicator uses logical inline borders, and the label flexes/truncates
  safely inside narrow RTL/LTR containers.
- Forced-colors mode maps the divider and summary focus to `CanvasText` and
  `Highlight`. Disabled summaries remain removed from the tab order.

## Related

- [Accordion](./accordion.md)
