# Vector editor

Status: **experimental**.

`<lm-vector-editor>` is a lightweight canvas editor over a plain JSON vector
document. It supports selection, pointer and keyboard transforms, grid and
angle snapping, and undo/redo history. Like `lm-svg-editor` it reuses the shared
editor shell and owns no persistence.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '@lumbre-ui/components/vector-editor';
```

```html
<lm-vector-editor label="Shapes" snap="8" angle-snap="15"></lm-vector-editor>
```

```ts
const editor = document.querySelector('lm-vector-editor');
editor.value = {
  width: 320,
  height: 200,
  objects: [
    { id: 'box', type: 'rect', x: 24, y: 24, width: 96, height: 64 },
    { id: 'oval', type: 'ellipse', x: 160, y: 80, width: 80, height: 48 },
  ],
};
editor.addEventListener('lm-save', (event) => persist(event.detail.value));
```

## Document model

```ts
interface VectorDocument {
  width: number;
  height: number;
  objects: readonly VectorObject[];
}

interface VectorObject {
  id: string;
  type: 'rect' | 'ellipse' | 'path';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  path?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}
```

The entry also exports pure helpers: `snapValue`, `moveObject`, `resizeObject`,
`rotateObject`, `hitTest`, `gridPath`, `findVectorObject` and
`replaceVectorObject`.

## API

| Attribute    | Property     | Type             | Default | Description                               |
| ------------ | ------------ | ---------------- | ------- | ----------------------------------------- |
| —            | `value`      | `VectorDocument` | empty   | Current document                          |
| `snap`       | `snap`       | `number`         | `8`     | Grid step; `0` disables position snapping |
| `angle-snap` | `angleSnap`  | `number`         | `15`    | Rotation step in degrees; `0` disables    |
| `grid`       | `grid`       | `boolean`        | `true`  | Shows the grid when `snap > 0`            |
| —            | `selectedId` | `string \| null` | `null`  | Selected object id                        |

Methods: `select(id)`, `undo()`, `redo()`, `deleteSelected()`.

Parts: `surface`, `tools`, `canvas`, `objects-panel`, `objects`, `object`,
`status-info` plus shared editor shell parts.

CSS custom properties: `--lm-vector-bg`, `--lm-vector-grid`,
`--lm-vector-fill`, `--lm-vector-stroke`, `--lm-vector-selection`.

Events: `lm-input` / `lm-change` (`{ value }`), `lm-save` (`{ value }`),
`lm-selection-change` (`{ id, object }`).

## Keyboard and accessibility

- The canvas is a focusable `role="application"` with a localized name. Arrow
  keys move the selected object by one snap step (or 1/10 units when snapping
  is off); `Delete`/`Backspace` deletes it; `Escape` clears selection.
- `Ctrl/Cmd+Z` undoes, `Ctrl/Cmd+Shift+Z` or `Ctrl/Cmd+Y` redoes; the toolbar
  exposes the same actions as buttons with disabled states.
- The object list is a set of buttons with `aria-pressed`; selecting an object
  works without pointer hit-testing.
- Pointer handles resize from the bottom corner and rotate from the top handle.
- `forced-colors` keeps shapes, selection and controls visible; layout uses
  container queries and logical properties for RTL.

## Related

- [SVG editor](./svg-editor.md)
- [Editor](./editor.md)
- [ADR 0012](../adr/0012-editores-vectoriales.md)
