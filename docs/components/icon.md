# Icon

Status: **beta**.

`<lm-icon>` renders an inline SVG from the icon registry. It uses `currentColor`, so it inherits the text color of its context.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/icon';
```

## Examples

```html
<lm-icon name="search" label="Search"></lm-icon>
<lm-icon name="check" label="Saved"></lm-icon>
<lm-icon name="chevron-down"></lm-icon>
<lm-icon name="chevron-down" flip></lm-icon>
```

Inside a button:

```html
<lm-button>
  <lm-icon slot="icon-start" name="plus"></lm-icon>
  Add account
</lm-button>
```

Register a custom icon:

```ts
import { registerIcon } from '@lumbre-ui/components/icon';

registerIcon(
  'spark',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/></svg>',
);
```

## API

### Attributes and properties

| Attribute | Property | Type             | Default | Description                               |
| --------- | -------- | ---------------- | ------- | ----------------------------------------- |
| `name`    | `name`   | `string`         | `""`    | Registered icon name                      |
| `size`    | `size`   | `sm \| md \| lg` | `md`    | Icon size                                 |
| `label`   | `label`  | `string`         | `""`    | Accessible name; omitted means decorative |
| `flip`    | `flip`   | `boolean`        | `false` | Mirrors the icon horizontally             |

### Parts

| Part   | Description                     |
| ------ | ------------------------------- |
| `base` | Icon wrapper containing the SVG |

### CSS custom properties

| Property         | Description      |
| ---------------- | ---------------- |
| `--lm-icon-size` | Width and height |

## Built-in icons

The package ships an original **Lumbre UI** icon set generated into the bundle:

`archive`, `binary`, `book-open`, `box`, `braces`, `check`, `chevron-down`,
`chevron-left`, `chevron-right`, `chevron-up`, `circle-check`, `circle-x`,
`database`, `file`, `file-archive`, `file-audio`, `file-box`,
`file-chart-column`, `file-code`, `file-cog`, `file-database`, `file-image`,
`file-json`, `file-key`, `file-pen`, `file-spreadsheet`, `file-text`,
`file-type`, `file-video`, `film`, `folder`, `globe`, `grip-vertical`, `image`, `info`, `key-round`, `link`, `loader`,
`menu`, `minus`, `music`, `palette`, `plus`, `presentation`, `search`,
`square-code`, `square-terminal`, `table`, `terminal`, `text`, `triangle-alert`, `type`,
`x`.

Compatibility aliases: `alert-triangle` → `triangle-alert`, `close` → `x`.

### Design contract

- 24 × 24 grid with a 3 px padding, so the live area is 18 × 18.
- 1.5 px stroke, round caps and round joins.
- `currentColor` only; dots may use `fill="currentColor"`.
- No filled shapes, gradients, filters or embedded text, so icons stay legible at
  `sm` size and in forced-colors mode.

The SVG sources live in `packages/components/scripts/icons/` and are
regenerated with:

```bash
bun run build:icons
```

The build validates the grid, stroke and fill contract before writing
`packages/components/src/icon/icons.generated.ts`.

## Accessibility

- Decorative icons set `aria-hidden="true"`.
- Icons with `label` set `role="img"` and `aria-label`.
- `lm-icon` is presentational and not focusable; keyboard and focus stay on the
  surrounding control.
- In RTL layouts, pass `flip` for directional icons such as chevrons.
- The icon has no animation or transitions; `forced-colors` keeps `currentColor`
  mapped to `CanvasText`.
- Do not use an icon as the only label of a button without an accessible name.

## Related

- [Button](./button.md)
- [Accessibility](../accessibility.md)
