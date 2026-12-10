# File icon

Status: **experimental**.

`<lm-file-icon>` renders a MIME-aware document icon with the file extension
drawn as a badge inside the icon. It is presentational: it never reads, opens
or uploads the file, and it works with a `File` or just a name and MIME type.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/file-icon';
```

## Examples

From a file:

```ts
const icon = document.createElement('lm-file-icon');
icon.file = file;
```

Standalone with a name:

```html
<lm-file-icon name="report.final.pdf" label="PDF report"></lm-file-icon>
<lm-file-icon name="photo.png" label="Photo"></lm-file-icon>
<lm-file-icon name="budget.xlsx" label="Budget spreadsheet"></lm-file-icon>
```

Without a file, pass the MIME type and extension explicitly:

```html
<lm-file-icon mime-type="application/zip" extension="7z" label="Archive"></lm-file-icon>
```

Sizes:

```html
<lm-file-icon name="notes.md" size="sm"></lm-file-icon>
<lm-file-icon name="notes.md" size="lg"></lm-file-icon>
```

Use it decoratively next to the file name, or pass `label` when the icon is the
only content:

```html
<span><lm-file-icon name="archive.tar.gz"></lm-file-icon> archive.tar.gz</span>
```

## API

### Attributes and properties

| Attribute   | Property    | Type                   | Default | Description                                             |
| ----------- | ----------- | ---------------------- | ------- | ------------------------------------------------------- |
| `file`      | `file`      | `File`                 | none    | Source of name, MIME type and extension (property only) |
| `name`      | `name`      | `string`               | `""`    | Name used when there is no file or to override it       |
| `mime-type` | `mimeType`  | `string`               | `""`    | MIME type override when there is no file                |
| `extension` | `extension` | `string`               | `""`    | Extension override; a leading dot is ignored            |
| `label`     | `label`     | `string`               | `""`    | Accessible name; without it the icon is decorative      |
| `size`      | `size`      | `"sm" \| "md" \| "lg"` | `"md"`  | Icon size                                               |

### Helpers

```ts
import { resolveFileIconCategory, resolveFileIconExtension } from '@lumbre-ui/components/file-icon';

resolveFileIconCategory({ name: 'data.csv' }); // 'spreadsheet'
resolveFileIconExtension({ name: 'archive.tar.gz' }); // 'gz'
```

### Categories

| Category       | Example extensions                                  | Icon                |
| -------------- | --------------------------------------------------- | ------------------- |
| `image`        | `png`, `jpg`, `gif`, `webp`, `avif`, `svg`          | `file-image`        |
| `audio`        | `mp3`, `wav`, `ogg`, `flac`, `m4a`                  | `file-audio`        |
| `video`        | `mp4`, `webm`, `mov`, `mkv`, `avi`                  | `file-video`        |
| `text`         | `txt`, `md`, `log`, `rtf`                           | `file-text`         |
| `code`         | `js`, `ts`, `tsx`, `py`, `go`, `rs`, `css`, `html`  | `file-code`         |
| `config`       | `json`, `yaml`, `toml`, `ini`, `.env`, `Dockerfile` | `file-json`         |
| `spreadsheet`  | `csv`, `tsv`, `xls`, `xlsx`, `ods`, `numbers`       | `file-spreadsheet`  |
| `presentation` | `ppt`, `pptx`, `odp`, `key`                         | `file-chart-column` |
| `document`     | `doc`, `docx`, `odt`, `pages`                       | `file-text`         |
| `pdf`          | `pdf`                                               | `file-text`         |
| `archive`      | `zip`, `rar`, `7z`, `tar`, `gz`, `xz`, `iso`        | `file-archive`      |
| `database`     | `db`, `sqlite`, `sqlite3`, `sql`, `mdb`             | `file-database`     |
| `font`         | `ttf`, `otf`, `woff`, `woff2`                       | `file-type`         |
| `design`       | `psd`, `ai`, `fig`, `sketch`, `xd`, `indd`          | `file-pen`          |
| `ebook`        | `epub`, `mobi`, `azw`, `azw3`, `fb2`                | `file-text`         |
| `cad`          | `dwg`, `dxf`, `stl`, `obj`, `step`                  | `file-box`          |
| `executable`   | `exe`, `msi`, `app`, `deb`, `rpm`, `apk`            | `file-cog`          |
| `certificate`  | `pem`, `crt`, `cer`, `key`, `p12`, `pfx`            | `file-key`          |
| `file`         | anything else                                       | `file`              |

MIME type wins when it identifies a category. Generic MIME values such as
`text/plain`, `application/octet-stream` or an empty type fall back to the name
and extension, so a CSV saved as `text/plain` still uses the spreadsheet icon.

### Parts

| Part        | Description                                 |
| ----------- | ------------------------------------------- |
| `base`      | Icon wrapper, including accessibility state |
| `icon`      | The SVG document shape                      |
| `extension` | The extension badge drawn inside the icon   |

### CSS custom properties

| Property                      | Description                  |
| ----------------------------- | ---------------------------- |
| `--lm-file-icon-size`         | Width and height of the icon |
| `--lm-file-icon-color`        | Icon color                   |
| `--lm-file-icon-badge-bg`     | Extension badge background   |
| `--lm-file-icon-badge-fg`     | Extension badge text color   |
| `--lm-file-icon-badge-radius` | Extension badge radius       |

## Accessibility

- By default the icon is decorative (`aria-hidden="true"`).
- With `label`, it renders `role="img"` and an accessible name.
- The extension badge is decorative; the file name must remain available as
  text or through the accessible name.
- The icon inherits `currentColor`, so it respects the surrounding theme.

## Related

- [Icon](./icon.md)
- [File picker](./file-picker.md)
- [API guidelines](../api-guidelines.md)
