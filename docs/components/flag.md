# Flag

Status: **experimental**.

`<lm-flag>` renders a country flag from an offline SVG set. It accepts an ISO
3166-1 alpha-2 code and does not require a network request to a flag service.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/flag';
```

## Examples

```html
<lm-flag country="es" label="Spain"></lm-flag>
<lm-flag country="us" label="United States" shape="circle"></lm-flag>
<lm-flag country="jp" size="lg"></lm-flag>
```

With text next to it, the flag is decorative and the text names the country:

```html
<span><lm-flag country="fr"></lm-flag> France</span>
```

React:

```tsx
<Flag country="es" label="Spain" shape="circle" size="sm" />
```

## API

### Attributes and properties

| Attribute | Property  | Type             | Default | Description                                  |
| --------- | --------- | ---------------- | ------- | -------------------------------------------- |
| `country` | `country` | `string`         | `""`    | ISO 3166-1 alpha-2 code, case-insensitive    |
| `label`   | `label`   | `string`         | `""`    | Accessible country name; empty is decorative |
| `size`    | `size`    | `sm \| md \| lg` | `md`    | Flag size                                    |
| `shape`   | `shape`   | `rect \| circle` | `rect`  | 4:3 rectangle or circular crop               |

### Unknown countries

An unknown or missing code renders a neutral placeholder with the code instead
of a broken image. If the SVG asset fails to load, the same placeholder is
shown until `country` changes.

## Parts

| Part       | Description                                     |
| ---------- | ----------------------------------------------- |
| `base`     | The flag wrapper, including accessibility state |
| `flag`     | The flag image                                  |
| `fallback` | Placeholder for unknown or unavailable flags    |

## CSS custom properties

| Property           | Description                      |
| ------------------ | -------------------------------- |
| `--lm-flag-size`   | Flag height                      |
| `--lm-flag-radius` | Radius for the rectangular shape |

The circular shape uses the flag height as its width and crops the image from
the center.

## Accessibility

- Without `label`, the flag is decorative and hidden from assistive technology.
- With `label`, it renders `role="img"` and the given accessible name.
- Use the country name as visible text when the flag is part of a row or list.
- The flag is not focusable or interactive and has no motion; `forced-colors` keeps an outline and placeholder text visible.
- The placeholder uses uppercase LATAM-neutral country codes and needs no localized copy.

## Assets

Flags are generated from [flag-icons](https://github.com/lipis/flag-icons) and
shipped as individual offline SVG assets. Each rendered flag only loads its own
file; there is no shared sprite or remote CDN request. Images use native lazy
loading so long lists of flags only fetch the rows near the viewport.

## Related

- [File icon](./file-icon.md)
- [File preview](./file-preview.md)
