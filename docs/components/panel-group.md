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

Stack of tabbed sections:

```html
<lm-panel-group layout="stack" relocatable>
  <lm-panel-zone name="explorer" label="Explorer" collapsible>
    <lm-panel name="files" heading="Files">…</lm-panel>
    <lm-panel name="recent" heading="Recent">…</lm-panel>
  </lm-panel-zone>
  <lm-panel-zone name="outline" label="Outline" collapsible>
    <lm-panel name="symbols" heading="Symbols">…</lm-panel>
  </lm-panel-zone>
</lm-panel-group>
```

Each stacked zone keeps its own tab strip as the section header. Expanding and
collapsing a section animates the zone box without covering its siblings.

## API

### Attributes and properties

| Attribute         | Property         | Type                                   | Default      | Description                                      |
| ----------------- | ---------------- | -------------------------------------- | ------------ | ------------------------------------------------ |
| `orientation`     | `orientation`    | `horizontal \| vertical`               | `horizontal` | Split direction                                  |
| `layout`          | `layout`         | `split \| stack`                       | `split`      | Split tree or a vertical stack of zones          |
| `single`          | `single`         | `boolean`                              | `false`      | Restricts a stack to one expanded section        |
| `size`            | `size`           | `number`                               | distributed  | Percentage size in the parent                    |
| `resize-handle`   | `resizeHandle`   | `horizontal \| vertical`               | assigned     | Divider orientation from parent                  |
| `resize-modifier` | `resizeModifier` | `alt \| ctrl \| meta \| shift \| none` | `alt`        | Modifier for adjacent-pair resizing              |
| `relocatable`     | `relocatable`    | `boolean`                              | `false`      | Moves panels between descendant zones            |
| `reorderable`     | `reorderable`    | `boolean`                              | `false`      | Enables reordering panels inside their zone      |
| `auto-created`    | `autoCreated`    | `boolean`                              | `false`      | Removes the group when it has no layout children |
| `min-size`        | `minSize`        | `number`                               | `10`         | Minimum percentage size in the parent            |
| `max-size`        | `maxSize`        | `number`                               | `100`        | Maximum percentage size in the parent            |

### Slots

| Slot    | Description                         |
| ------- | ----------------------------------- |
| default | `lm-panel-zone` or `lm-panel-group` |

### Parts

| Part            | Description                                  |
| --------------- | -------------------------------------------- |
| `base`          | The layout container                         |
| `resize-handle` | The divider handle                           |
| `resize-grip`   | Grip shown on hover, focus or while resizing |

### Events

| Event                   | Detail                                                     | Description                       |
| ----------------------- | ---------------------------------------------------------- | --------------------------------- |
| `lm-panel-resize`       | `{ orientation, sizes }`                                   | Sizes were resized                |
| `lm-panel-resize-limit` | `{ target, kind, orientation, requested, min, max, size }` | A child resize reached its limits |
| `lm-panel-move`         | `{ name, from, to }`                                       | Panel moved between zones         |
| `lm-panel-reorder`      | `{ name, zone, from, to }`                                 | Panel reordered inside a zone     |
| `lm-panel-split`        | `{ target, zone, orientation, side }`                      | A split zone was created          |
| `lm-panel-detach`       | `{ name, from, panel, clientX, clientY }`                  | Panel dropped outside zones       |

### CSS custom properties

| Property                    | Description                             |
| --------------------------- | --------------------------------------- |
| `--lm-panel-zone-border`    | Divider color                           |
| `--lm-panel-divider-size`   | Gap between children and divider handle |
| `--lm-panel-divider-color`  | Grip border color                       |
| `--lm-panel-stack-duration` | Stack collapse/expand duration          |
| `--lm-panel-stack-easing`   | Stack collapse/expand easing            |

## Behavior

- Children are direct `lm-panel-zone` or nested `lm-panel-group` elements.
- `layout="split"` distributes sizes across the split tree.
- `layout="stack"` lays direct zones out vertically. Each zone keeps its own
  tab strip as the section header; mark zones `collapsible` to show the
  collapse control. Nested groups are not stack sections; use direct zones.
- Stack sections keep their percentage size while collapsed. Expanding restores
  the previous distribution instead of compressing the remaining sections.
- A zone heading adds a dynamic row above the tab strip. When the heading row
  changes height, a collapsed section re-applies its fixed height, so the
  collapse control and the tab strip stay visible.
- With `single`, opening a stack section closes the other collapsible sections.
- Stack collapse and expansion animate the zone with `flex-grow`, so siblings
  grow or shrink in place. The section content is hidden and inert once the
  collapse animation finishes.
- Expanded stack sections get a resize divider; collapsed sections and the last
  expanded section do not. Stack dividers use the same gap and handle geometry
  as split dividers.
- Missing sizes are distributed equally or from the remaining percentage.
- Direct `lm-panel-zone` and nested `lm-panel-group` children are separated by
  a real gap controlled by `--lm-panel-divider-size` (6 px by default). The gap
  is reserved as padding on the layout child itself, so it survives reordering
  and works the same for zones and groups. The resize handle uses the same
  padding area instead of drawing a line over a panel, so scrollbars and content
  stay inside their own panel bounds. The gap has a divider tint so it stays
  visible in both orientations, even when panels share the same background.
  `--lm-panel-divider-size` and `--lm-panel-divider-color` inherit, so set them
  on the group or an ancestor to reach every zone; each zone keeps using the
  inherited value instead of resetting it.
- Every child except the last receives a divider handle with a slim grip that
  appears on hover, keyboard focus or while a resize gesture is active.
- The gap focus outline waits 50 ms while the pointer rests over the divider, so
  incidental pointer movement does not flash the active divider. Keyboard focus
  shows it immediately.
- Moving or reordering panels keeps the gap and reassigns the remaining divider
  handles, including nested vertical groups.
- Pointer resizing is delegated to `ResizeGesture` in core.
- Each child can set `min-size` and `max-size` as percentages. Attempts beyond
  those limits clamp the layout and emit `lm-panel-resize-limit` from the
  constrained child, so an ancestor can hide or relocate it.
- The same 6 px divider and straight-ended grip are used between zones and
  between expanded sections in a stack group.
- Keyboard resizing: Left/Right on horizontal dividers, Up/Down on vertical
  dividers; Shift increases the step from 2% to 10%.
- By default, resizing splits the children into two sides at the dragged divider.
  The side that gains space expands proportionally and the side that loses space
  shrinks proportionally, so the divider still follows the pointer exactly.
- Holding the configured `resize-modifier` (Alt by default) switches that gesture
  to the adjacent-pair behavior: only the two children sharing the divider change.
  Set `resize-modifier="ctrl"`, `"meta"`, `"shift"` or `"none"` as needed; the
  modifier is read when the pointer resize starts.
- A divider inside a nested group is owned by that group; ancestor groups do not
  resize their own children in response.
- Nested groups resize independently.
- `lm-panel-resize` is emitted after pointer and keyboard resizing.
- With `relocatable`, panel and tab drag handles move a panel between descendant
  zones. The target zone highlights during the gesture.
- With `reorderable`, dragging a tab reorders it inside its zone. Interactive
  controls in the tab never start a drag.
- The grip icon is the visible affordance; `lm-tabs` and zones share it.
- Escape or pointercancel cancels a relocation.
- `Alt+Arrow` moves a focused tab's panel to the nearest zone in that direction.
- `Alt+Shift+Arrow` reorders the focused tab within its zone; horizontal zones
  use Left/Right and stacked zones use Up/Down.
- In a stack group, Arrow Up/Down, Home and End move focus between section
  collapse controls. Enter or Space toggles the focused section.
- Dropping a panel on a collapsed stack section expands it before adding the
  panel.
- Dragging and dropping inside the same zone reorders the panel. Tabs reorder
  while their bounds stay inside the tab strip; dropping them over the content
  area can split the zone instead.
- Dropping within 25% of a target zone edge splits that zone. Left/Right create a
  horizontal nested group; Top/Bottom create a vertical one. In a stack group,
  every split creates a sibling section of the target zone (before for Top/Left,
  after for Bottom/Right) instead of nesting a new group.
- A tab dragged over the content area for 50 ms also triggers a split, including
  over its own zone and in the middle of another section. Before that interval
  the drop only reorders or moves.
- Splits create an `auto-created` group and zone, so repeated splits support N
  divisions and empty branches clean themselves up.
- The drop preview distinguishes a move (zone outline) from a split (half-zone
  highlight).
- Pointer relocation starts after a 4 px threshold, so clicks keep selecting tabs.
- For tabs, the drag ghost and source animation only start once the dragged tab's
  bounds leave the tab strip completely. While the tab stays inside the strip it
  behaves as a reorder, with no floating ghost.
- Tab reordering inside the strip runs live and uses the same FLIP animation as
  `lm-tabs`, including the dragged tab. Reduced motion disables it.
- Panel header drags animate from the threshold and use the edge preview.
- While dragging, focus outlines are suppressed for the gesture.
- Dropping outside every zone emits a pure `lm-panel-detach` event with the panel,
  its source zone and the drop coordinates. The group does not create a window.
- Hosts can listen to `lm-panel-detach` and compose their own behavior, for
  example moving the panel into an `lm-window` appended to the document body so
  it stays outside the group bounds.
- Moves append the same panel to the target zone, select it and focus its tab.
- `auto-created` marks a group for automatic removal when it has no layout
  children. Marking empty auto-created zones as well cascades the cleanup from
  the leaf to the parent groups. Explicitly authored groups are never removed.
- Authored zones are never removed either. Listen to `lm-zone-panels-change` on
  the group and remove zones whose `count` reaches `0`, or keep them as fixed
  sections. A fixed section keeps a visible title from its `label`, or from the
  `heading` slot when it needs richer content.
- Auto-created groups with the same orientation as their parent are flattened,
  and an auto-created group with a single layout child is replaced by that child.
  Repeated splits therefore stay a flat sequence of zones instead of chaining
  one-child groups, and each divider still resizes only its two adjacent
  children.

## Accessibility

- Divider handles are focusable separators with orientation and value.
- The handle label is localized.
- Keyboard resizing is available without pointer drag.
- Focus remains on the handle after resizing.
- The separator label is localized through `msg()` (`Redimensionar paneles` in
  Spanish) and updates with the locale.
- Split/stack spacing and divider alignment use logical inline padding/inset, so
  handles and focus stay correct in RTL and narrow containers.
- The drag ghost animation runs only under `prefers-reduced-motion:
no-preference`; resize-handle transitions are disabled under reduce.
- Forced-colors mode maps the ghost, grips and focus rings to `CanvasText`,
  `Canvas` and `Highlight`.

## Related

- [Panel](./panel.md)
- [Panel zone](./panel-zone.md)
- [Window](./window.md)
