# Empty state

Status: **experimental**.

`<lm-empty-state>` is a centered placeholder for empty collections, search
results and first-run states.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/empty-state';
```

## Examples

```html
<lm-empty-state heading="No results" description="Try another search.">
  <lm-button slot="actions" variant="outline">Clear filters</lm-button>
</lm-empty-state>
```

Compact:

```html
<lm-empty-state compact heading="No items"></lm-empty-state>
```

## API

| Attribute     | Property      | Type      | Default | Description        |
| ------------- | ------------- | --------- | ------- | ------------------ |
| `heading`     | `heading`     | `string`  | `""`    | Main message       |
| `description` | `description` | `string`  | `""`    | Supporting message |
| `compact`     | `compact`     | `boolean` | `false` | Reduced padding    |

Slots: default, `icon`, `heading`, `description`, `actions`.

Parts: `base`, `icon`, `heading`, `description`, `actions`.

## Behavior

- Empty heading, description, icon, actions and default content are hidden.
- The heading renders as an `<h3>` so it fits inside most section hierarchies.

## Accessibility

- The heading is a real heading element, and the description is a paragraph so assistive technology announces a clear structure.
- Slotted actions keep their native semantics and keyboard behavior; the component adds no hidden focus stops.
- Decorative icons belong in the `icon` slot with `aria-hidden="true"` or an appropriate label on the icon itself.
- Compact mode only reduces spacing; names, roles and reading order stay identical.
- The centered layout, `40ch` description measure and wrapping actions use
  logical properties, keeping the empty state usable in RTL and narrow
  viewports.
- Forced-colors mode renders the icon and description with `CanvasText`. There
  are no animations or transitions, so reduced motion needs no override.
- The component has no built-in copy: heading, description, icon and actions
  are supplied and localized by the application.

## Related

- [Skeleton](./skeleton.md)
- [Spinner](./spinner.md)
