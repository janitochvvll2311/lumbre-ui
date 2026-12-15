# Panel zone

Status: **experimental**.

`<lm-panel-zone>` is a leaf tab group for `lm-panel` children. It coordinates
selection, tab focus and close handling, renders its own tab strip and
generates each `lm-tab` from the panel's `heading`, `icon` and `closable`
attributes.

It does not resize its own allocated area, move panels between regions or
detach windows; those behaviours belong to the parent panel group. A zone can
also be a collapsible section inside an `lm-panel-group[layout="stack"]`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/panel';
import '@lumbre-ui/components/panel-zone';
```

## Examples

Tabs:

```html
<lm-panel-zone name="inspector" label="Inspector" heading="Inspector">
  <lm-panel name="properties" heading="Properties" closable>
    <p>Properties content.</p>
  </lm-panel>
  <lm-panel name="styles" heading="Styles">
    <p>Styles content.</p>
  </lm-panel>
</lm-panel-zone>
```

Zone heading with custom content:

```html
<lm-panel-zone name="explorer" label="Explorer">
  <span slot="heading"><lm-icon name="search"></lm-icon> Explorer</span>
  <lm-panel name="files" heading="Files">…</lm-panel>
</lm-panel-zone>
```

Without a `heading` slot the row renders `label` as small text. When neither
exists, the row is hidden.

A fixed section keeps its title while it has no panels:

```html
<lm-panel-zone name="sidebar" label="Explorer">
  <!-- Panels come and go; the zone stays in the layout. -->
</lm-panel-zone>
```

## API

### Attributes and properties

| Attribute       | Property       | Type                     | Default  | Description                                     |
| --------------- | -------------- | ------------------------ | -------- | ----------------------------------------------- |
| `name`          | `name`         | `string`                 | `""`     | Identifier used by the group                    |
| `selected`      | `selected`     | `string`                 | `""`     | Selected panel in tab layout                    |
| `label`         | `label`        | `string`                 | `""`     | Accessible tab-list name and default zone title |
| `size`          | `size`         | `number`                 | equal    | Percentage size in the group                    |
| `resize-handle` | `resizeHandle` | `horizontal \| vertical` | assigned | Divider orientation from the group              |
| `relocatable`   | `relocatable`  | `boolean`                | `false`  | Shows relocation handles on panels and tabs     |
| `reorderable`   | `reorderable`  | `boolean`                | `false`  | Enables reordering inside the zone              |
| `collapsible`   | `collapsible`  | `boolean`                | `false`  | Shows the section collapse control              |
| `collapsed`     | `collapsed`    | `boolean`                | `false`  | Hides the tab panels in a stack section         |
| `auto-created`  | `autoCreated`  | `boolean`                | `false`  | Removes the zone when it becomes empty          |
| `min-size`      | `minSize`      | `number`                 | `10`     | Minimum percentage size in the group            |
| `max-size`      | `maxSize`      | `number`                 | `100`    | Maximum percentage size in the group            |

### Methods

| Method         | Description             |
| -------------- | ----------------------- |
| `select(name)` | Selects a panel by name |

### Slots

| Slot      | Description                                                      |
| --------- | ---------------------------------------------------------------- |
| default   | `lm-panel` elements                                              |
| `heading` | Arbitrary title content above the tab strip; defaults to `label` |

### Parts

| Part            | Description                                        |
| --------------- | -------------------------------------------------- |
| `base`          | The zone container                                 |
| `chrome`        | The tab strip row, including the collapse control  |
| `heading`       | The zone heading row                               |
| `collapse`      | The section collapse control                       |
| `tablist`       | The internal tab strip                             |
| `tab`           | Forwarded base of the generated tab                |
| `tab-close`     | Forwarded close control of the tab                 |
| `panels`        | Themed panel scroller                              |
| `empty`         | Empty-state indicator shown when the zone is empty |
| `resize-handle` | Divider handle assigned by the group               |
| `resize-grip`   | Grip shown on hover, focus or while resizing       |

The handle fills the gap reserved by the parent group. The gap keeps a subtle
divider tint so vertical and horizontal gaps stay visible. Hovering the handle
for 50 ms shows the focus outline; keyboard focus shows it immediately.

### Events

| Event                      | Detail                      | Description                              |
| -------------------------- | --------------------------- | ---------------------------------------- |
| `lm-zone-select`           | `{ name, previous }`        | Selected panel changed                   |
| `lm-zone-collapse-request` | `{ name, collapsed }`       | Cancelable section collapse request      |
| `lm-zone-collapse`         | `{ name, collapsed }`       | Section collapse state changed           |
| `lm-zone-panels-change`    | `{ name, count, previous }` | The number of panels in the zone changed |
| `lm-panel-close`           | `{ name }`                  | A panel was removed by the zone          |
| `lm-panel-reorder`         | `{ name, zone, from, to }`  | A panel was reordered inside the zone    |

### CSS custom properties

| Property                     | Description                                                   |
| ---------------------------- | ------------------------------------------------------------- |
| `--lm-panel-zone-bg`         | Zone background                                               |
| `--lm-panel-zone-border`     | Tab strip and divider border                                  |
| `--lm-panel-divider-size`    | Gap between children and divider handle                       |
| `--lm-panel-divider-color`   | Grip border color                                             |
| `--lm-panel-zone-tab-gap`    | Space between tabs                                            |
| `--lm-panel-zone-tab-height` | Tab strip minimum height; defaults to the panel header height |
| `--lm-panel-zone-tab-inset`  | Inline inset of the tab strip and tab content                 |

## Behavior

- The zone selects the first panel when no valid selection exists.
- The heading row sits above the tab strip. Its `heading` slot accepts arbitrary
  content and falls back to the zone `label` in small text. Use it on a zone that
  stays in the layout, including one that can be empty. `label` also names the
  tab list for assistive tech.
- A zone inside an `lm-panel-group[layout="stack"]` is a section. Set
  `collapsible` to render the collapse control at the start of the tab strip;
  `collapsed` hides the panels and leaves the tab strip visible. The group owns
  the section size, animation and `single` coordination.
- The zone renders its own tablist. Each tab is an `lm-tab` generated from the
  panel's `heading`, `icon` and `closable` attributes.
- The tablist uses the shared `TabsController` from core, so it provides the
  same roving tabindex, Arrow/Home/End navigation and FLIP reorder animation as
  standalone `lm-tabs`.
- The panel's `header`, `icon` and `actions` slot content is adopted into the
  tab, with a default heading fallback. The nodes move back to the panel when
  the panel moves to another zone.
- Panels receive `panel-mode="tab"` and `selected`. They keep an `aria-label`
  from the heading instead of `aria-labelledby`, because tabs live in the zone
  shadow root and panels are light-DOM children.
- The tab strip uses `--lm-panel-header-height` as its complete box height.
  `--lm-panel-zone-tab-inset` sets the tab strip inline inset and the matching
  tab content inset, so the chrome height and the content edge stay aligned.
- Closing a closable tab emits a pure `lm-panel-close` and then removes the
  panel. A panel that emits `lm-panel-close` is removed by its zone.
- Closing the selected tab selects the next available panel and moves focus.
- Panels are direct light DOM children; order follows DOM order.
- With `reorderable`, dragging a tab reorders the panel inside the zone.
  Reordering animates with the shared FLIP helper from core and emits
  `lm-panel-reorder`.
- `Alt+Arrow` reorders the focused tab inside the zone when `reorderable` is
  enabled and the zone is not already relocation-owned by an `lm-panel-group`.
- `reorderAt` and `reorderTo` expose the same DOM moves for host code.
- `lm-zone-panels-change` fires whenever the panel count changes. An ancestor
  can listen for `count === 0` and remove the zone from a non-auto-created
  section. An empty zone shows a muted indicator centered in the panel area; it
  scales with the available space between `1.5rem` and `4rem`.
- `auto-created` removes the zone when its last panel disappears. This allows
  dynamic layouts to cascade empty nested groups upwards.

## Accessibility

- The tab strip is a `tablist` labelled by `label`.
- Tab triggers use `role="tab"` and `aria-selected`.
- Because triggers live in the zone shadow and panels live in the light DOM,
  the zone does not use cross-root `aria-controls`; panels expose their heading
  as an accessible name instead.
- Panels use `role="tabpanel"`.
- The section collapse control exposes `aria-expanded` and `aria-controls`.
- Stack groups move focus between section collapse controls with Arrow Up/Down,
  Home and End.
- The default tab list label (`Paneles`), section expand/collapse labels and
  resize-handle label are localized through `msg()` and update with the locale.
- Tab strips scroll horizontally inside narrow containers; logical inline padding
  and borders mirror in RTL; tab relocating and chevron transitions are disabled
  under `prefers-reduced-motion`.
- Forced-colors mode maps zone borders, drop indicators, collapse focus and the
  empty indicator to `CanvasText` and `Highlight`.

## Related

- [Panel](./panel.md)
- [Tabs](./tabs.md)
- [Window](./window.md)
