# Dropzone

Status: **experimental**.

`<lm-dropzone>` is a visual drop area for files, links, text, HTML and custom
drag payloads. It wraps the core `DropzoneWatcher` and stays payload-agnostic:
listen to `lm-drop`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/dropzone';
```

## Examples

Files and links:

```html
<lm-dropzone label="Uploads" multiple accept="image/*,.pdf"> Drop images or PDFs here </lm-dropzone>
```

Listen to the payload:

```html
<lm-dropzone id="uploads" multiple>
  <strong>Drop anything</strong>
</lm-dropzone>

<script>
  const zone = document.querySelector('#uploads');
  zone.addEventListener('lm-drop', (event) => {
    const { accepted, files, rejected, payload } = event.detail;
    console.log({ accepted, files, rejected, links: payload.links, data: payload.data });
  });
</script>
```

Directories, opt-in:

```html
<lm-dropzone label="Project folder" directories max-depth="3"> Drop a folder </lm-dropzone>
```

Paste files:

```html
<lm-dropzone label="Paste area" paste>Paste a file here</lm-dropzone>
```

## API

### Attributes and properties

| Attribute     | Property      | Type      | Default | Description                             |
| ------------- | ------------- | --------- | ------- | --------------------------------------- |
| `accept`      | `accept`      | `string`  | `""`    | Native file filter (`image/*,.pdf`)     |
| `multiple`    | `multiple`    | `boolean` | `false` | Allows more than one file               |
| `max-files`   | `maxFiles`    | `number`  | none    | Maximum accepted files                  |
| `min-size`    | `minSize`     | `number`  | none    | Minimum file size in bytes              |
| `max-size`    | `maxSize`     | `number`  | none    | Maximum file size in bytes              |
| `paste`       | `paste`       | `boolean` | `false` | Accepts files pasted from the clipboard |
| `directories` | `directories` | `boolean` | `false` | Traverses dropped directories           |
| `max-depth`   | `maxDepth`    | `number`  | `4`     | Maximum directory depth                 |
| `disabled`    | `disabled`    | `boolean` | `false` | Suspends interaction                    |
| `label`       | `label`       | `string`  | `""`    | Accessible name for the drop area       |

### Events

| Event           | Detail              | Description                   |
| --------------- | ------------------- | ----------------------------- |
| `lm-drag-enter` | `{ active: true }`  | A valid drag entered the area |
| `lm-drag-leave` | `{ active: false }` | The drag left the area        |
| `lm-drop`       | `DropResult`        | A drop or paste was validated |

`DropResult`:

| Field      | Description                                                                 |
| ---------- | --------------------------------------------------------------------------- |
| `payload`  | `{ dataTransfer, types, files, links, text, html, data }`                   |
| `files`    | Files accepted after validation                                             |
| `rejected` | `[{ file, reason }]` with `type`, `size`, `count`, `multiple` or `rejected` |
| `accepted` | Whether the drop is accepted, including non-file payloads                   |

### Methods

| Method       | Description                               |
| ------------ | ----------------------------------------- |
| `validate()` | Validates files without emitting a drop   |
| `dragging`   | Whether a valid drag is currently over it |

### Slots

| Slot    | Description                                      |
| ------- | ------------------------------------------------ |
| default | Drop content; a localized hint is shown if empty |

### Parts

| Part   | Description      |
| ------ | ---------------- |
| `base` | The drop surface |

### CSS custom properties

| Property                  | Description               |
| ------------------------- | ------------------------- |
| `--lm-dropzone-padding`   | Inner padding             |
| `--lm-dropzone-radius`    | Surface radius            |
| `--lm-dropzone-border`    | Border color              |
| `--lm-dropzone-bg`        | Surface background        |
| `--lm-dropzone-active-bg` | Background while dragging |

## Accessibility

- The drop area is a labelled group; drag-and-drop itself is pointer-only.
- Pair it with `lm-file-picker` or a regular input for keyboard users.
- `data-drop-active` is set on the host for styling; it is removed on leave,
  drop and disconnect.
- The default group label and empty hint are localized through `msg()` (`Zona
de descarte`, `Suelta archivos, enlaces o elementos aquí` in Spanish) and
  update with locale changes; slotted content overrides the hint.
- The centered drop surface uses logical layout and fills narrow RTL/LTR
  containers. `disabled` applies reduced opacity and blocks pointer interaction.
- `prefers-reduced-motion` disables the border-color transition, and
  forced-colors keeps the dashed border and drag-active state visible with
  `ButtonText` and `Highlight`.

## Related

- [Core utilities](../core.md#dropzonecontroller)
- [Scrollbar](./scrollbar.md)
- [API guidelines](../api-guidelines.md)
