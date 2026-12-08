# Panel group

Status: **experimental**.

`<lm-panel-group>` is a recursive layout node. It contains `lm-panel-zone` leaves
or nested `lm-panel-group` nodes, distributes percentage sizes and provides
pointer and keyboard resizing.

There is no separate split-panel component: a group with two children covers
that case, and nested groups cover quadrants and arbitrary split trees.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/panel';
import '@lumbre-ui/components/panel-zone';
import '@lumbre-ui/components/panel-group';
```

## Examples

Two columns:

```html
<lm-panel-group orientation="horizontal">
  <lm-panel-zone name="sidebar" label="Sidebar">
    <lm-panel name="explorer" heading="Explorer"><p>Files.</p></lm-panel>
  </lm-panel-zone>
  <lm-panel-zone name="editor" label="Editor">
    <lm-panel name="file" heading="index.ts"><p>Source.</p></lm-panel>
  </lm-panel-zone>
</lm-panel-group>
```

Quadrants:

```html
<lm-panel-group orientation="horizontal">
  <lm-panel-group orientation="vertical">
    <lm-panel-zone name="top-left" label="Top left">
      <lm-panel name="a" heading="A">A</lm-panel>
    </lm-panel-zone>
    <lm-panel-zone name="bottom-left" label="Bottom left">
      <lm-panel name="b" heading="B">B</lm-panel>
    </lm-panel-zone>
  </lm-panel-group>
  <lm-panel-group orientation="vertical">
    <lm-panel-zone name="top-right" label="Top right">
      <lm-panel name="c" heading="C">C</lm-panel>
    </lm-panel-zone>
    <lm-panel-zone name="bottom-right" label="Bottom right">
      <lm-panel name="d" heading="D">D</lm-panel>
    </lm-panel-zone>
  </lm-panel-group>
</lm-panel-group>
```

Explicit sizes:

```html
<lm-panel-group>
  <lm-panel-zone name="sidebar" label="Sidebar" size="22">…</lm-panel-zone>
  <lm-panel-zone name="editor" label="Editor" size="78">…</lm-panel-zone>
</lm-panel-group>
```

## API

### Attributes and properties

| Attribute       | Property       | Type                     | Default      | Description                                      |
| --------------- | -------------- | ------------------------ | ------------ | ------------------------------------------------ |
| `orientation`   | `orientation`  | `horizontal \| vertical` | `horizontal` | Split direction                                  |
| `size`          | `size`         | `number`                 | distributed  | Percentage size in the parent                    |
| `resize-handle` | `resizeHandle` | `horizontal \| vertical` | assigned     | Divider orientation from parent                  |
| `relocatable`   | `relocatable`  | `boolean`                | `false`      | Moves panels between descendant zones            |
| `auto-created`  | `autoCreated`  | `boolean`                | `false`      | Removes the group when it has no layout children |

### Slots

| Slot    | Description                         |
| ------- | ----------------------------------- |
| default | `lm-panel-zone` or `lm-panel-group` |

### Parts

| Part            | Description          |
| --------------- | -------------------- |
| `base`          | The layout container |
| `resize-handle` | The divider handle   |

### Events

| Event                     | Detail                                | Description                   |
| ------------------------- | ------------------------------------- | ----------------------------- |
| `lm-panel-resize`         | `{ orientation, sizes }`              | Sizes were resized            |
| `lm-panel-move`           | `{ name, from, to }`                  | Panel moved between zones     |
| `lm-panel-reorder`        | `{ name, zone, from, to }`            | Panel reordered inside a zone |
| `lm-panel-split`          | `{ target, zone, orientation, side }` | A split zone was created      |
| `lm-panel-detach-request` | `{ name, from }`                      | Cancelable request to detach  |
| `lm-panel-detach`         | `{ name, from, window }`              | A panel moved into a window   |
| `lm-panel-dock`           | `{ name, to }`                        | A floating panel returned     |

### CSS custom properties

| Property                 | Description   |
| ------------------------ | ------------- |
| `--lm-panel-zone-border` | Divider color |

## Behavior

- Children are direct `lm-panel-zone` or nested `lm-panel-group` elements.
- Missing sizes are distributed equally or from the remaining percentage.
- Every child except the last receives a divider handle.
- Pointer resizing is delegated to `ResizableController` in core.
- Keyboard resizing: Left/Right on horizontal dividers, Up/Down on vertical
  dividers; Shift increases the step from 2% to 10%.
- Resizing clamps both adjacent children to 10%.
- Nested groups resize independently.
- `lm-panel-resize` is emitted after pointer and keyboard resizing.
- With `relocatable`, panel and tab drag handles move a panel between descendant
  zones. The target zone highlights during the gesture.
- Escape or pointercancel cancels a relocation.
- `Alt+Arrow` moves a focused tab's panel to the nearest zone in that direction.
- `Alt+Shift+Arrow` reorders the focused tab within its zone; horizontal zones
  use Left/Right and stacked zones use Up/Down.
- Dragging and dropping inside the same zone reorders the panel. Tab drags within
  their own zone never split it, so reordering stays predictable.
- Dropping within 25% of a target zone edge splits that zone. Left/Right create a
  horizontal nested group; Top/Bottom create a vertical one.
- Splits create an `auto-created` group and zone, so repeated splits support N
  divisions and empty branches clean themselves up.
- The drop preview distinguishes a move (zone outline) from a split (half-zone
  highlight).
- Pointer relocation starts after a 4 px threshold, so clicks keep selecting tabs.
- While dragging, a floating ghost follows the pointer and the source tab or panel
  animates; focus outlines are suppressed for the gesture.
- Dropping outside every zone is a **cancelable** `lm-panel-detach-request`. Without
  a `preventDefault()`, the group creates an `lm-window` with the same panel,
  selects it and emits `lm-panel-detach`.
- The default only runs when the host has registered `lm-window`. Registering that
  element is the opt-in for the built-in floating window; without it the drop is a
  no-op, so hosts can compose their own behavior.
- Calling `preventDefault()` on that request leaves the layout untouched, so a host
  can compose its own detach behavior instead of using the built-in window.
- The detach control on `lm-panel` also emits `lm-panel-detach-request`; the
  enclosing group applies the same default.
- Closing the window docks the panel back into its source zone, or the first
  available zone if the source was removed.
- Dragging the window header over a zone docks it and emits `lm-panel-dock`.
- Moves append the same panel to the target zone, select it and focus its tab.
- Reordering inside a zone and detaching to windows are separate behaviours.
- `auto-created` marks a group for automatic removal when it has no layout
  children. Marking empty auto-created zones as well cascades the cleanup from
  the leaf to the parent groups. Explicitly authored groups are never removed.

## Accessibility

- Divider handles are focusable separators with orientation and value.
- The handle label is localized.
- Keyboard resizing is available without pointer drag.
- Focus remains on the handle after resizing.

## Related

- [Panel](./panel.md)
- [Panel zone](./panel-zone.md)
- [Window](./window.md)
