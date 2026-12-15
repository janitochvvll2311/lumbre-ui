# Alert

Status: **experimental**.

`<lm-alert>` is an inline message with semantic tones, optional actions and
dismissal.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/alert';
```

## Examples

```html
<lm-alert tone="success" heading="Saved"> Your changes are live. </lm-alert>
```

Dismissible with actions:

```html
<lm-alert tone="warning" heading="Quota almost reached" dismissible>
  You have used 90% of your storage.
  <lm-button slot="actions" size="sm" variant="outline">Upgrade</lm-button>
</lm-alert>
```

## API

| Attribute     | Property      | Type                                                 | Default   | Description              |
| ------------- | ------------- | ---------------------------------------------------- | --------- | ------------------------ |
| `tone`        | `tone`        | `neutral \| primary \| success \| warning \| danger` | `neutral` | Semantic tone            |
| `heading`     | `heading`     | `string`                                             | `""`      | Optional heading         |
| `dismissible` | `dismissible` | `boolean`                                            | `false`   | Shows the dismiss button |
| `open`        | `open`        | `boolean`                                            | `true`    | Visibility               |

Slots: default, `icon`, `heading`, `actions`.

Parts: `base`, `icon`, `content`, `heading`, `body`, `actions`, `close`.

Events: `lm-close` when dismissed.

## Accessibility

- Warning and danger tones use `role="alert"`; other tones use `role="status"`.
- The dismiss button has a localized accessible name.
- The icon is decorative; provide text for the message.
- The dismiss button name is localized through `msg()` (`Descartar` in
  Spanish); all other copy is supplied by the application.
- The accent border uses logical `border-inline-start`, so it mirrors in RTL,
  while actions wrap and the alert stays within narrow viewports.
- Forced-colors mode maps borders and the dismiss focus ring to `CanvasText`
  and `Highlight`. The alert has no animations or transitions, so reduced
  motion needs no override.

## Related

- [Toast](./toast.md)
- [Empty state](./empty-state.md)
