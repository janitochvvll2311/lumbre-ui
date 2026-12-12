# Panel zone

Status: **experimental**.

`<lm-panel-zone>` is a leaf region for `lm-panel` children. It arranges them as
tabs or as a stack and coordinates selection, tab focus and close handling. Tab
layout renders an internal `lm-tabs` and generates each `lm-tab` from the
panel's `heading`, `icon` and `closable` attributes.

It does not resize its own allocated area, move panels between regions or
detach windows; those behaviours belong to the parent panel group. It does
coordinate vertical resizing between expanded stack panels.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/panel';
import '@lumbre-ui/components/panel-zone';
```

## Examples

Tabs:

```html
<lm-panel-zone name="inspector" label="Inspector">
  <lm-panel name="properties" heading="Properties" closable>
    <p>Properties content.</p>
  </lm-panel>
  <lm-panel name="styles" heading="Styles">
    <p>Styles content.</p>
  </lm-panel>
</lm-panel-zone>
```

Stack:

```html
<lm-panel-zone name="sidebar" layout="stack">
  <lm-panel name="explorer" heading="Explorer" collapsible>
    <p>Files.</p>
  </lm-panel>
  <lm-panel name="outline" heading="Outline" collapsible>
    <p>Symbols.</p>
  </lm-panel>
</lm-panel-zone>
```

## API

### Attributes and properties

| Attribute       | Property       | Type                     | Default  | Description                                 |
| --------------- | -------------- | ------------------------ | -------- | ------------------------------------------- |
| `name`          | `name`         | `string`                 | `""`     | Identifier used by the group                |
| `layout`        | `layout`       | `tabs \| stack`          | `tabs`   | Panel arrangement                           |
| `selected`      | `selected`     | `string`                 | `""`     | Selected panel in tab layout                |
| `label`         | `label`        | `string`                 | `""`     | Accessible tab-list name                    |
| `size`          | `size`         | `number`                 | equal    | Percentage size in the group                |
| `resize-handle` | `resizeHandle` | `horizontal \| vertical` | assigned | Divider orientation from the group          |
| `relocatable`   | `relocatable`  | `boolean`                | `false`  | Shows relocation handles on panels and tabs |
| `reorderable`   | `reorderable`  | `boolean`                | `false`  | Enables reordering inside the zone          |
| `collapsible`   | `collapsible`  | `boolean`                | `false`  | Shows the section collapse control          |
| `collapsed`     | `collapsed`    | `boolean`                | `false`  | Hides the tab panels in a stack section     |
| `auto-created`  | `autoCreated`  | `boolean`                | `false`  | Removes the zone when it becomes empty      |
| `single`        | `single`       | `boolean`                | `false`  | Restricts stack to one expanded panel       |
| `min-size`      | `minSize`      | `number`                 | `10`     | Minimum percentage size in the group        |
| `max-size`      | `maxSize`      | `number`                 | `100`    | Maximum percentage size in the group        |

### Methods

| Method         | Description             |
| -------------- | ----------------------- |
| `select(name)` | Selects a panel by name |

### Slots

| Slot    | Description         |
| ------- | ------------------- |
| default | `lm-panel` elements |

### Parts

| Part            | Description                                       |
| --------------- | ------------------------------------------------- |
| `base`          | The zone container                                |
| `chrome`        | The tab strip row, including the collapse control |
| `collapse`      | The section collapse control                      |
| `tablist`       | The internal tab strip                            |
| `tab`           | Forwarded base of the generated tab               |
| `tab-close`     | Forwarded close control of the tab                |
| `panels`        | Themed scroller in tabs; flex container in stack  |
| `resize-handle` | Divider handle assigned by the group              |
| `resize-grip`   | Grip shown on hover, focus or while resizing      |

The handle fills the gap reserved by the parent group. The gap keeps a subtle
divider tint so vertical and horizontal gaps stay visible. Hovering the handle
for 50 ms shows the focus outline; keyboard focus shows it immediately.

### Events

| Event                      | Detail                                                     | Description                               |
| -------------------------- | ---------------------------------------------------------- | ----------------------------------------- |
| `lm-zone-select`           | `{ name, previous }`                                       | Selected panel changed                    |
| `lm-zone-collapse-request` | `{ name, collapsed }`                                      | Cancelable section collapse request       |
| `lm-zone-collapse`         | `{ name, collapsed }`                                      | Section collapse state changed            |
| `lm-panel-close`           | `{ name }`                                                 | A panel was removed by the zone           |
| `lm-panel-resize`          | `{ orientation, sizes }`                                   | Expanded stack panels changed size        |
| `lm-panel-resize-limit`    | `{ target, kind, orientation, requested, min, max, size }` | A panel or zone resize reached its limits |
| `lm-panel-reorder`         | `{ name, zone, from, to }`                                 | A panel was reordered inside the zone     |

### CSS custom properties

| Property                        | Description                                                   |
| ------------------------------- | ------------------------------------------------------------- |
| `--lm-panel-zone-bg`            | Zone background                                               |
| `--lm-panel-zone-border`        | Tab strip and divider border                                  |
| `--lm-panel-divider-size`       | Gap between children and divider handle                       |
| `--lm-panel-divider-color`      | Grip border color                                             |
| `--lm-panel-zone-tab-gap`       | Space between tabs                                            |
| `--lm-panel-zone-tab-height`    | Tab strip minimum height; defaults to the panel header height |
| `--lm-panel-zone-tab-inset`     | Inline inset of the tab strip and tab content                 |
| `--lm-panel-zone-stack-gap`     | Space between panels; defaults to the divider size            |
| `--lm-panel-zone-stack-padding` | Stack padding                                                 |
| `--lm-panel-stack-duration`     | Stack collapse/expand duration (default 160ms)                |
| `--lm-panel-stack-easing`       | Stack collapse/expand easing                                  |

## Behavior

- Tab layout selects the first panel when no valid selection exists.
- A zone inside an `lm-panel-group[layout="stack"]` is a section. Set
  `collapsible` to render the collapse control at the start of the tab strip;
  `collapsed` hides the panels and leaves the tab strip visible. The group owns
  the section size, animation and `single` coordination.
- Tab layout renders its own tablist inside the zone. Each tab is an `lm-tab`
  generated from the panel's `heading`, `icon` and `closable` attributes.
- The tablist uses the shared `TabsController` from core, so it provides the
  same roving tabindex, Arrow/Home/End navigation and FLIP reorder animation as
  standalone `lm-tabs`.
- The panel's `header`, `icon` and `actions` slot content is adopted into the
  tab, with a default heading fallback. The nodes move back to the panel when
  the layout switches to stack or the panel moves to another zone.
- Panels receive `panel-mode="tab"` and `selected`. They keep an `aria-label`
  from the heading instead of `aria-labelledby`, because tabs live in the zone
  shadow root and panels are light-DOM children.
- Stack layout uses `panel-mode="stack"` and keeps every header visible. Several panels can stay expanded; set `single` to restrict the stack to one active panel.
- The tab strip and stack headers share `--lm-panel-header-height` as their
  complete box height. `--lm-panel-zone-tab-inset` sets the tab strip inline
  inset and the matching tab content inset, so the chrome height and the content
  edge stay aligned when the layout changes.
- Stack panels use a dedicated trigger button. Actions and close controls stay
  outside the trigger. Content scrolls inside each expanded panel instead of the
  zone.
- The zone animates the panel box with `flex-grow`, so the remaining panels grow
  or shrink in place. Collapsed content stays mounted during the transition and
  becomes `inert` when the animation finishes.
- Expanded stack panels get percentage `size` values and a resize divider
  between them. The zone owns the vertical gesture, the min/max clamps and the
  `lm-panel-resize` event.
- When a panel resize is clamped, `lm-panel-resize-limit` bubbles from the
  panel so an ancestor can hide or relocate it.
- Closing a closable tab emits a pure `lm-panel-close` and then removes the
  panel. A panel that emits `lm-panel-close` is removed by its zone.
- Closing the selected tab selects the next available panel and moves focus.
- Panels are direct light DOM children; order follows DOM order.
- With `reorderable`, dragging a stack header or a tab reorders the panel inside
  the zone. Tab-layout reordering animates with the shared FLIP helper from core
  and emits `lm-panel-reorder`.
- `Alt+Arrow` reorders the focused tab or stack summary inside the zone when
  `reorderable` is enabled and the zone is not already relocation-owned by an
  `lm-panel-group`.
- `reorderAt` and `reorderTo` expose the same DOM moves for host code.
- `auto-created` removes the zone when its last panel disappears. This allows
  dynamic layouts to cascade empty nested groups upwards.

## Accessibility

- The tab strip is a `tablist` labelled by `label`.
- Tab triggers use `role="tab"` and `aria-selected`.
- Because triggers live in the zone shadow and panels live in the light DOM,
  the zone does not use cross-root `aria-controls`; panels expose their heading
  as an accessible name instead.
- Panels use `role="tabpanel"` in tab mode.
- Stacked panels expose a disclosure trigger with `aria-expanded` and
  `aria-controls`; actions are siblings, not descendants.
- Stack triggers support Arrow Up/Down, Home and End focus movement.

## Related

- [Panel](./panel.md)
- [Tabs](./tabs.md)
- [Window](./window.md)
