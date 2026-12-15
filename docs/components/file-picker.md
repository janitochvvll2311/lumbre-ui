# File picker

Status: **experimental**.

`<lm-file-picker>` is a form-associated control for selecting local files. It
combines an optional `lm-dropzone` with a native file input and a removable file
list. It never uploads anything: validation happens in the component and the
application receives the accepted `File` objects.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/file-picker';
```

## Examples

Single file:

```html
<lm-file-picker label="Avatar" name="avatar" accept="image/*" help-text="PNG or JPEG">
</lm-file-picker>
```

Multiple images with limits:

```html
<lm-file-picker
  label="Gallery"
  name="photos"
  accept="image/*"
  multiple
  max-files="5"
  max-size="5242880"
  max-total-size="20971520"
>
</lm-file-picker>
```

Button-only picker:

```html
<lm-file-picker label="Contract" name="contract" accept=".pdf" dropzone="false"> </lm-file-picker>
```

Directory selection and mobile camera:

```html
<lm-file-picker label="Project" name="project" directory></lm-file-picker>
<lm-file-picker label="Receipt" name="receipt" accept="image/*" capture="environment">
</lm-file-picker>
```

React:

```tsx
<FilePicker
  label="Attachments"
  name="attachments"
  multiple
  onLmChange={(event) => setFiles(event.detail.files)}
  onLmReject={(event) => console.log(event.detail.rejected)}
/>
```

## API

### Attributes and properties

| Attribute        | Property       | Type                            | Default | Description                                 |
| ---------------- | -------------- | ------------------------------- | ------- | ------------------------------------------- |
| `files`          | `files`        | `File[]`                        | `[]`    | Accepted files (property only)              |
| `name`           | `name`         | `string`                        | `""`    | Form field name used for every file         |
| `accept`         | `accept`       | `string`                        | `""`    | Native file filter (`image/*,.pdf`)         |
| `multiple`       | `multiple`     | `boolean`                       | `false` | Allows more than one file                   |
| `max-files`      | `maxFiles`     | `number`                        | none    | Maximum accepted files                      |
| `min-size`       | `minSize`      | `number`                        | none    | Minimum file size in bytes                  |
| `max-size`       | `maxSize`      | `number`                        | none    | Maximum file size in bytes                  |
| `max-total-size` | `maxTotalSize` | `number`                        | none    | Maximum combined size in bytes              |
| `directory`      | `directory`    | `boolean`                       | `false` | Selects a directory                         |
| `capture`        | `capture`      | `"" \| "user" \| "environment"` | `""`    | Camera hint for mobile browsers             |
| `dropzone`       | `dropzone`     | `boolean`                       | `true`  | Shows the drag and drop area                |
| `label`          | `label`        | `string`                        | `""`    | Visible label                               |
| `help-text`      | `helpText`     | `string`                        | `""`    | Help text                                   |
| `error-message`  | `errorMessage` | `string`                        | `""`    | Custom validation message                   |
| `required`       | `required`     | `boolean`                       | `false` | Requires at least one file                  |
| `disabled`       | `disabled`     | `boolean`                       | `false` | Disables interaction and form participation |
| `invalid`        | `invalid`      | `boolean`                       | `false` | Forces the invalid state                    |

### Events

| Event       | Detail                                   | Description                                 |
| ----------- | ---------------------------------------- | ------------------------------------------- |
| `lm-change` | `{ files: File[] }`                      | The accepted selection changed              |
| `lm-reject` | `{ rejected: FilePickerRejectedFile[] }` | Files were rejected by type, size or limits |

`FilePickerRejectedFile` is `{ file, reason }` with `type`, `size`, `count`,
`multiple`, `total` or `rejected`.

### Methods

| Method                | Description                                          |
| --------------------- | ---------------------------------------------------- |
| `open()`              | Opens the native file selector                       |
| `clear()`             | Removes every accepted file                          |
| `remove(file)`        | Removes one file. Without arguments removes the host |
| `checkValidity()`     | Runs the form validation                             |
| `reportValidity()`    | Runs validation and shows the message                |
| `setCustomValidity()` | Sets a custom validation message                     |
| `markTouched()`       | Makes validation errors visible                      |

### Form behavior

- `required` fails when no file is accepted.
- Each accepted file is appended to `FormData` under `name`.
- Without `name`, a single file is submitted as a `File` and multiple files use
  the fallback `file` field.
- Reset and state restore clear the selection and rejection list.

### Slots

| Slot        | Description             |
| ----------- | ----------------------- |
| `label`     | Replaces the label text |
| `help-text` | Replaces the help text  |

### Parts

| Part            | Description                         |
| --------------- | ----------------------------------- |
| `field`         | Label, control and help wrapper     |
| `label`         | The visible label                   |
| `required`      | The required marker                 |
| `control`       | Drop area, button and lists wrapper |
| `dropzone`      | The nested drop area                |
| `browse`        | The native picker trigger           |
| `icon`          | The upload icon                     |
| `files`         | The selected file list              |
| `file`          | A selected file row                 |
| `file-name`     | The file name                       |
| `file-size`     | The formatted file size             |
| `remove`        | The remove button                   |
| `rejected`      | The rejected file list              |
| `rejected-file` | A rejected file row                 |
| `help-text`     | The help or error message           |

### CSS custom properties

| Property                  | Description                                   |
| ------------------------- | --------------------------------------------- |
| `--lm-file-picker-gap`    | Space between the drop area, button and lists |
| `--lm-file-picker-bg`     | Browse button background                      |
| `--lm-file-picker-fg`     | Text color                                    |
| `--lm-file-picker-border` | Border color                                  |
| `--lm-file-picker-muted`  | Secondary text color                          |

## Accessibility

- The browse button carries the label, description and invalid state, and is
  reachable with Tab.
- The drop area is a labelled group; it complements, never replaces, the button.
- Rejected files are announced in a labelled list with the reason as text.
- Files are exposed as text and size; the remove buttons include the file name
  in their accessible label.
- The native input stays hidden and is opened programmatically.
- Built-in copy (browse label, drop hint, validation, selected/rejected list
  names, remove labels and rejection reasons) is localized through `msg()` and
  updates with locale changes; file names come from the application and sizes
  use `lm-format-bytes`.
- Logical flex rows keep file names truncating and remove buttons reachable in
  RTL and narrow viewports; required, invalid, disabled and rejected states are
  visible and announced.
- Forced-colors mode maps borders, focus rings, file metadata and rejection text
  to `ButtonText`, `Highlight` and `Mark`. The component has no animations or
  transitions, so reduced motion needs no override.

## Related

- [Dropzone](./dropzone.md)
- [Form controls](../form-controls.md)
- [API guidelines](../api-guidelines.md)
