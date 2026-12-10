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

The package ships a curated **Lucide** subset (ISC) generated into the bundle:

`archive`, `binary`, `book-open`, `box`, `braces`, `check`, `chevron-down`,
`chevron-left`, `chevron-right`, `chevron-up`, `circle-check`, `circle-x`,
`database`, `file`, `file-archive`, `file-audio`, `file-box`,
`file-chart-column`, `file-code`, `file-cog`, `file-database`, `file-image`,
`file-json`, `file-key`, `file-pen`, `file-spreadsheet`, `file-text`,
`file-type`, `file-video`, `film`, `folder`, `globe`, `image`, `info`, `key-round`, `link`, `loader`,
`menu`, `minus`, `music`, `palette`, `plus`, `presentation`, `search`,
`square-code`, `square-terminal`, `table`, `terminal`, `text`, `triangle-alert`, `type`,
`x`.

Compatibility alias: `alert-triangle` → `triangle-alert`.

The subset lives in `packages/components/scripts/build-icons.mjs` and is
regenerated with:

```bash
bun run build:icons
```

## Accessibility

- Decorative icons set `aria-hidden="true"`.
- Icons with `label` set `role="img"` and `aria-label`.
- Do not use an icon as the only label of a button without an accessible name.

## Related

- [Button](./button.md)
- [Accessibility](../accessibility.md)
