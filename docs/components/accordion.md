# Accordion

Status: **beta**.

`<lm-accordion>` groups collapsible `<lm-accordion-item>` panels. Single mode keeps one panel open; `multiple` allows several. Headers are native buttons inside a configurable heading level.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/accordion';
```

## Examples

```html
<lm-accordion>
  <lm-accordion-item label="Shipping">
    <p>Orders ship in 2–3 business days.</p>
  </lm-accordion-item>
  <lm-accordion-item label="Returns">
    <p>Return within 30 days.</p>
  </lm-accordion-item>
  <lm-accordion-item label="Support" disabled>
    <p>Unavailable in this demo.</p>
  </lm-accordion-item>
</lm-accordion>
```

Multiple open panels and a custom heading level:

```html
<lm-accordion multiple>
  <lm-accordion-item heading-level="2" open>
    <span slot="header">Account</span>
    <p>Signed in as Ada.</p>
  </lm-accordion-item>
</lm-accordion>
```

Lazy panel:

```html
<lm-accordion-item label="Reports" lazy>
  <template>
    <heavy-chart></heavy-chart>
  </template>
</lm-accordion-item>
```

The template content is cloned only when the panel opens for the first time and then stays mounted. It uses the shared `LazyContentController`.

## API

### Attributes and properties

| Element             | Attribute       | Property       | Type      | Default | Description                         |
| ------------------- | --------------- | -------------- | --------- | ------- | ----------------------------------- |
| `lm-accordion`      | `multiple`      | `multiple`     | `boolean` | `false` | Allows more than one open item      |
| `lm-accordion-item` | `open`          | `open`         | `boolean` | `false` | Expands the panel                   |
| `lm-accordion-item` | `disabled`      | `disabled`     | `boolean` | `false` | Prevents toggling                   |
| `lm-accordion-item` | `label`         | `label`        | `string`  | `""`    | Header fallback when no header slot |
| `lm-accordion-item` | `heading-level` | `headingLevel` | `number`  | `3`     | Heading level, clamped to 1–6       |
| `lm-accordion-item` | `lazy`          | `lazy`         | `boolean` | `false` | Defers content until first open     |

### Methods

| Element             | Method          | Description             |
| ------------------- | --------------- | ----------------------- |
| `lm-accordion-item` | `toggle()`      | Toggles unless disabled |
| `lm-accordion-item` | `focusHeader()` | Focuses the header      |

### Slots

| Element             | Slot     | Description                    |
| ------------------- | -------- | ------------------------------ |
| `lm-accordion`      | —        | `lm-accordion-item` elements   |
| `lm-accordion-item` | —        | Panel body                     |
| `lm-accordion-item` | `header` | Rich header; overrides `label` |

### Parts

| Element             | Part      | Description           |
| ------------------- | --------- | --------------------- |
| `lm-accordion`      | `base`    | The accordion wrapper |
| `lm-accordion-item` | `item`    | The item surface      |
| `lm-accordion-item` | `heading` | The heading wrapper   |
| `lm-accordion-item` | `header`  | The trigger button    |
| `lm-accordion-item` | `panel`   | The panel region      |

### Events

| Element             | Event      | Detail            |
| ------------------- | ---------- | ----------------- |
| `lm-accordion-item` | `lm-open`  | `{ open: true }`  |
| `lm-accordion-item` | `lm-close` | `{ open: false }` |

### CSS custom properties

| Property                        | Description              |
| ------------------------------- | ------------------------ |
| `--lm-accordion-border`         | Divider color            |
| `--lm-accordion-header-padding` | Header padding           |
| `--lm-accordion-panel-padding`  | Panel padding            |
| `--lm-accordion-duration`       | Expand/collapse duration |
| `--lm-accordion-easing`         | Expand/collapse easing   |

## Accessibility

- Each header is a native `<button>` with `aria-expanded` and `aria-controls`.
- Header text sits inside a configurable heading level (`role="heading"` + `aria-level`).
- Each panel is a `region` labelled by its header.
- Closed panels stay mounted but are `inert`, so their content is not focusable or exposed to assistive technology.
- Arrow Down/Up and Home/End move focus between enabled headers.
- Disabled items are removed from the tab order and from arrow navigation.
- Open and close animate the panel height; the transition is skipped with `prefers-reduced-motion`.

## Related

- [Card](./card.md)
- [Breadcrumb](./breadcrumb.md)
- [Accessibility](../accessibility.md)
