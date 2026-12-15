# File icon

Status: **experimental**.

`<lm-file-icon>` renders a MIME-aware document icon with the file extension
drawn as a badge attached to the bottom-right corner. It is presentational: it
never reads, opens or uploads the file, and it works with a `File` or just a
name and MIME type. The badge overhangs the icon bounds slightly and always
keeps the first five extension characters before adding an ellipsis.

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

Standalone with a name and MIME type:

```html
<lm-file-icon name="report.final.pdf" mime-type="application/pdf" label="PDF report"></lm-file-icon>
<lm-file-icon name="photo.png" mime-type="image/png" label="Photo"></lm-file-icon>
<lm-file-icon
  name="budget.xlsx"
  mime-type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  label="Budget spreadsheet"
></lm-file-icon>
```

Without a file, pass the MIME type and extension explicitly:

```html
<lm-file-icon mime-type="application/zip" extension="7z" label="Archive"></lm-file-icon>
```

Sizes and colors:

```html
<lm-file-icon name="notes.md" mime-type="text/markdown" size="sm"></lm-file-icon>
<lm-file-icon name="notes.md" mime-type="text/markdown" size="lg"></lm-file-icon>
<lm-file-icon
  name="report.pdf"
  mime-type="application/pdf"
  color="#dc2626"
  extension-color="#4666e0"
></lm-file-icon>
```

`color` changes the document shape and `extension-color` changes the badge
text. They can be different. The badge background remains theme-aware; override
it with `--lm-file-icon-badge-bg` when a solid colored badge is needed. The
badge scales with the host height, so expanding the icon from a preview or a
custom layout keeps the extension legible.

Directories and symbolic links use `kind`:

```html
<lm-file-icon kind="directory" name="src" label="Folder"></lm-file-icon>
<lm-file-icon kind="link" name="latest" label="Symbolic link"></lm-file-icon>
```

Use it decoratively next to the file name, or pass `label` when the icon is the
only content:

```html
<span>
  <lm-file-icon name="archive.tar.gz" mime-type="application/gzip"></lm-file-icon>
  archive.tar.gz
</span>
```

## API

### Attributes and properties

| Attribute         | Property         | Type                              | Default  | Description                                             |
| ----------------- | ---------------- | --------------------------------- | -------- | ------------------------------------------------------- |
| `file`            | `file`           | `File`                            | none     | Source of name, MIME type and extension (property only) |
| `name`            | `name`           | `string`                          | `""`     | Name used when there is no file or to override it       |
| `mime-type`       | `mimeType`       | `string`                          | `""`     | MIME type override when there is no file                |
| `extension`       | `extension`      | `string`                          | `""`     | Extension override; a leading dot is ignored            |
| `kind`            | `kind`           | `"file" \| "directory" \| "link"` | `"file"` | Directory or link; overrides MIME                       |
| `label`           | `label`          | `string`                          | `""`     | Accessible name; without it the icon is decorative      |
| `size`            | `size`           | `"sm" \| "md" \| "lg"`            | `"md"`   | Icon size                                               |
| `color`           | `color`          | `string`                          | `""`     | Document shape color; empty inherits `currentColor`     |
| `extension-color` | `extensionColor` | `string`                          | `""`     | Extension badge text color; empty uses the theme color  |

### Helpers

```ts
import { resolveFileIconCategory, resolveFileIconExtension } from '@lumbre-ui/components/file-icon';

resolveFileIconCategory({ name: 'data.csv', mimeType: 'text/plain' }); // 'spreadsheet'
resolveFileIconCategory({ name: 'file', mimeType: 'application/octet-stream' }); // 'file'
resolveFileIconExtension({ name: 'archive.tar.gz' }); // 'gz'
```

### Categories

| Category       | Example extensions                                 | Icon              |
| -------------- | -------------------------------------------------- | ----------------- |
| `image`        | `png`, `jpg`, `gif`, `webp`, `avif`, `svg`         | `image`           |
| `audio`        | `mp3`, `wav`, `ogg`, `flac`, `m4a`                 | `music`           |
| `video`        | `mp4`, `webm`, `mov`, `mkv`, `avi`                 | `film`            |
| `text`         | `txt`, `md`, `log`, `rtf`                          | `text`            |
| `code`         | `js`, `ts`, `tsx`, `py`, `go`, `rs`, `css`, `html` | `square-code`     |
| `config`       | `yaml`, `toml`, `ini`, `env`                       | `braces`          |
| `data`         | `json`, `xml`, `+json`                             | `file-json`       |
| `web`          | `html`, `css`, `scss`                              | `globe`           |
| `shell`        | `sh`, `bash`, `zsh`                                | `terminal`        |
| `binary`       | `wasm`                                             | `binary`          |
| `spreadsheet`  | `csv`, `tsv`, `xls`, `xlsx`, `ods`, `numbers`      | `table`           |
| `presentation` | `ppt`, `pptx`, `odp`, `key`                        | `presentation`    |
| `document`     | `doc`, `docx`, `odt`, `pages`                      | `file-text`       |
| `pdf`          | `pdf`                                              | `file-text`       |
| `archive`      | `zip`, `rar`, `7z`, `tar`, `gz`, `xz`, `iso`       | `archive`         |
| `database`     | `db`, `sqlite`, `sqlite3`, `sql`, `mdb`            | `database`        |
| `font`         | `ttf`, `otf`, `woff`, `woff2`                      | `type`            |
| `design`       | `psd`, `ai`, `fig`, `sketch`, `xd`, `indd`         | `palette`         |
| `ebook`        | `epub`, `mobi`, `azw`, `azw3`, `fb2`               | `book-open`       |
| `cad`          | `dwg`, `dxf`, `stl`, `obj`, `step`                 | `box`             |
| `executable`   | `exe`, `msi`, `app`, `deb`, `rpm`, `apk`           | `square-terminal` |
| `certificate`  | `pem`, `crt`, `cer`, `key`, `p12`, `pfx`           | `key-round`       |
| `folder`       | directories (`kind="directory"`)                   | `folder`          |
| `link`         | symbolic links (`kind="link"`)                     | `link`            |
| `file`         | anything else                                      | `file`            |

The extension examples are descriptive. Detection uses the MIME type first:
`text/plain` with a `.csv` name uses the spreadsheet icon because the catalog
has an explicit `text/plain.{csv,tsv}` rule. Generic MIME values such as
`application/octet-stream`, an empty type or a missing MIME type fall back to
the generic `file` icon; the extension is still drawn as a badge.

### MIME matching

The catalog has two MIME levels and a generic fallback:

1. **Precise**: both MIME parts are defined, such as `text/csv` or
   `application/pdf`. Extension qualifiers can refine the match.
2. **Family**: only the first part is defined, such as `image/*` or `font`.
3. **Fallback**: `*` or an empty pattern uses the generic file icon.

Patterns are always evaluated from the most specific to the most generic:
single extension, extension set, extension wildcard, subtype set, family
wildcard and generic fallback. Exact MIME types win over family patterns, and
the file extension only refines a MIME match.

Catalog patterns support these forms:

| Pattern                       | Example                                      | Meaning                                   |
| ----------------------------- | -------------------------------------------- | ----------------------------------------- |
| `family/subtype.extension`    | `text/plain.json`                            | Exact MIME limited to one extension       |
| `family/subtype.{ext1, ext2}` | `text/plain.{csv,tsv}`                       | Exact MIME limited to a set of extensions |
| `family/subtype.*`            | `text/plain.*`                               | Exact MIME with any extension             |
| `family/subtype`              | `application/pdf`                            | Same as `.*`                              |
| `family/{sub1, sub2}`         | `application/{zip,x-rar-compressed,vnd.rar}` | Several exact subtypes in the same family |
| `family/*`                    | `image/*`                                    | Any subtype in the family                 |
| `family`                      | `font`                                       | Same as `family/*`                        |
| `*` or empty                  | `*`                                          | Generic fallback                          |

Dots inside a MIME subtype are supported. For a definition such as
`application/vnd.openxmlformats-officedocument.wordprocessingml.document`, the
parser keeps both a full-subtype interpretation and a possible extension
qualifier; the actual file MIME decides which one applies. Use braces when a
subtype contains dots and an extension qualifier is also needed.

### Parts

| Part        | Description                                         |
| ----------- | --------------------------------------------------- |
| `base`      | Icon wrapper, including accessibility state         |
| `icon`      | The SVG document shape                              |
| `extension` | Extension badge overhanging the bottom-right corner |

### CSS custom properties

| Property                         | Description                  |
| -------------------------------- | ---------------------------- |
| `--lm-file-icon-size`            | Width and height of the icon |
| `--lm-file-icon-color`           | Icon color                   |
| `--lm-file-icon-badge-bg`        | Extension badge background   |
| `--lm-file-icon-badge-fg`        | Extension badge text color   |
| `--lm-file-icon-badge-radius`    | Extension badge radius       |
| `--lm-file-icon-badge-font-size` | Extension badge font size    |

`color` and `extension-color` set `--lm-file-icon-color` and
`--lm-file-icon-badge-fg` respectively. The CSS custom properties can also be
set from an ancestor or with `::part()`.

The icon does not impose a fill layout. A consumer such as a preview can size
the host and the SVG scales uniformly:

```css
lm-file-icon {
  inline-size: 100%;
  block-size: 100%;
}
```

`--lm-file-icon-size` is the default size; external `inline-size` and
`block-size` override it without changing the icon internals.

## Accessibility

- By default the icon is decorative (`aria-hidden="true"`).
- With `label`, it renders `role="img"` and an accessible name.
- The extension badge is decorative; the file name must remain available as
  text or through the accessible name.
- The icon inherits `currentColor`, so it respects the surrounding theme.
- The extension badge uses logical inset positioning and mirrors its overhang to
  the bottom-left in RTL. Its font-size uses container query units, so it scales
  with `size` and externally expanded hosts.
- Forced-colors mode maps the icon and badge to `CanvasText`/`Canvas`; the
  component has no animations or transitions.
- There is no built-in copy: the accessible `label` and optional file name are
  supplied by the application.

## Related

- [Icon](./icon.md)
- [File picker](./file-picker.md)
- [API guidelines](../api-guidelines.md)
