# Panel

Status: **experimental**.

`<lm-panel>` is a neutral content container used standalone, by `lm-tabs` and,
in the future, by panel zones and floating windows.

The panel is usable on its own. Parent coordinators decide its mode, selection,
movement and detach behavior. The panel emits **pure events** for close and
detach and never removes, moves or detaches itself; those behaviors are optional
and composed by a parent or application.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/panel';
```

## Examples

Standalone:

```html
<lm-panel heading="Inspector" closable detachable collapsible>
  <lm-icon slot="icon" name="search"></lm-icon>
  <lm-button slot="actions" size="sm" variant="ghost">Pin</lm-button>
  <p>Panel content.</p>
</lm-panel>
```

Without a header:

```html
<lm-panel no-header>
  <p>Content only.</p>
</lm-panel>
```

Inside tabs:

```html
<lm-tabs selected="account">
  <lm-tab name="account">Account</lm-tab>
  <lm-panel slot="panel" name="account" heading="Account">
    <p>Panel body.</p>
  </lm-panel>
</lm-tabs>
```

`lm-tabs` sets `panel-mode="tab"`, `selected`, `labelled-by` and the accessible
role. The panel header is hidden in tab mode; the tab trigger is owned by
`lm-tabs`.

## API

### Attributes and properties

| Attribute       | Property       | Type                                   | Default      | Description                           |
| --------------- | -------------- | -------------------------------------- | ------------ | ------------------------------------- |
| `name`          | `name`         | `string`                               | `""`         | Identifier used by coordinators       |
| `heading`       | `heading`      | `string`                               | `""`         | Default header title                  |
| `icon`          | `icon`         | `string`                               | `""`         | Icon name rendered through `lm-icon`  |
| `panel-mode`    | `panelMode`    | `standalone \| tab \| stack \| window` | `standalone` | Mode controlled by the parent         |
| `selected`      | `selected`     | `boolean`                              | `false`      | Selection in tab mode                 |
| `labelled-by`   | `labelledBy`   | `string`                               | `""`         | ID of the controlling tab or trigger  |
| `lazy`          | `lazy`         | `boolean`                              | `false`      | Defers content until first selection  |
| `closable`      | `closable`     | `boolean`                              | `false`      | Shows the close control               |
| `detachable`    | `detachable`   | `boolean`                              | `false`      | Shows the detach control              |
| `relocatable`   | `relocatable`  | `boolean`                              | `false`      | Shows the relocation drag handle      |
| `reorderable`   | `reorderable`  | `boolean`                              | `false`      | Shows the in-zone reorder drag handle |
| `collapsible`   | `collapsible`  | `boolean`                              | `false`      | Shows the collapse control            |
| `collapsed`     | `collapsed`    | `boolean`                              | `false`      | Collapses the content                 |
| `no-header`     | `noHeader`     | `boolean`                              | `false`      | Hides the header entirely             |
| `size`          | `size`         | `number`                               | assigned     | Percentage size in a stack zone       |
| `min-size`      | `minSize`      | `number`                               | `10`         | Minimum percentage when resized       |
| `max-size`      | `maxSize`      | `number`                               | `100`        | Maximum percentage when resized       |
| `resize-handle` | `resizeHandle` | `vertical \| ""`                       | assigned     | Divider assigned by a stack zone      |

### Methods

| Method                   | Description                                   |
| ------------------------ | --------------------------------------------- |
| `focusSummary(options?)` | Focuses the disclosure trigger in stack mode. |

### Slots

| Slot      | Description                |
| --------- | -------------------------- |
| default   | Panel content              |
| `header`  | Replaces the default title |
| `icon`    | Replaces the default icon  |
| `actions` | Extra header actions       |

### Parts

| Part            | Description                   |
| --------------- | ----------------------------- |
| `base`          | The panel surface             |
| `header`        | The panel header              |
| `drag-handle`   | The relocation handle         |
| `icon`          | The icon wrapper              |
| `title`         | The default title             |
| `actions`       | Header actions wrapper        |
| `collapse`      | Collapse control              |
| `detach`        | Detach control                |
| `close`         | Close control                 |
| `content`       | The content wrapper           |
| `resize-handle` | Divider segment in stack mode |
| `resize-grip`   | Grip shown while resizing     |

### Events

| Event                       | Detail                                                     | Description                             |
| --------------------------- | ---------------------------------------------------------- | --------------------------------------- |
| `lm-panel-close`            | `{ name }`                                                 | Pure close notification                 |
| `lm-panel-detach`           | `{ name }`                                                 | Pure detach notification                |
| `lm-panel-collapse-request` | `{ name, collapsed }`                                      | Cancelable local collapse               |
| `lm-panel-resize-limit`     | `{ target, kind, orientation, requested, min, max, size }` | A stack resize reached the panel limits |

`lm-panel-close` and `lm-panel-detach` are pure notifications: the panel never
removes, moves or detaches itself, and it does not provide a default
implementation. A parent or application listens and composes the behavior, for
example an `lm-panel-zone` removing the panel on close or an app moving it into
an `lm-window` on detach.

Collapse is self-contained: the panel toggles locally unless a parent cancels
`lm-panel-collapse-request`.

### CSS custom properties

| Property                        | Description                        |
| ------------------------------- | ---------------------------------- |
| `--lm-panel-bg`                 | Panel background                   |
| `--lm-panel-fg`                 | Text color                         |
| `--lm-panel-border`             | Border color                       |
| `--lm-panel-header-bg`          | Header background                  |
| `--lm-panel-header-height`      | Header box height                  |
| `--lm-panel-header-padding`     | Header padding                     |
| `--lm-panel-padding`            | Content padding                    |
| `--lm-panel-tab-padding-inline` | Content inline inset in tab layout |

## Behavior

- Standalone panels render a `region` when they have a visible `heading`.
- `panel-mode="tab"` renders a `tabpanel` with the parent-provided
  `aria-labelledby` and `hidden` state.
- `--lm-panel-header-height` sets the complete header box; controls are
  centered inside it and do not add extra block size. The zone sets
  `--lm-panel-tab-padding-inline` to match its tab strip inset, so tab content
  starts on the same line as the tab surface.
- `panel-mode="stack"` with `collapsible` renders a dedicated disclosure trigger
  button. Close, detach and `actions` stay outside the trigger, so focusable
  controls are never nested inside an interactive summary. The content scrolls
  inside the panel, not in the zone.
- The zone animates the panel box with `flex-grow`; the panel keeps its content
  mounted and marks it `inert` once the collapsed animation finishes.
- The panel header is hidden in tab mode.
- `lazy` defers light DOM content until `selected` becomes true.
- Close and detach controls are only shown when explicitly enabled.
- In a stack zone, `size` and `min-size`/`max-size` participate in the
  vertical panel resize. The zone emits `lm-panel-resize-limit` on the panel
  when a requested size crosses those limits, so an ancestor can hide or
  relocate it.
- `relocatable` and `reorderable` show the grip handle; only a parent panel
  group or panel zone enables the actual gesture.
- In a reorderable zone, dragging the panel header moves the panel. Interactive
  controls inside the header never start a drag.
- The `header`, `icon` and `actions` slots are the rich header contract. A panel
  zone adopts those nodes into its tab in tab layout and restores them in stack.
- A coordinator such as `lm-tabs`, a panel zone or a panel group decides what to
  do with each event. Close and detach have no default implementation.

## Accessibility

- Standalone panels with a heading are labelled regions.
- Tab panels keep `role="tabpanel"` and `aria-labelledby`.
- Collapse controls expose `aria-expanded`; stack mode uses a disclosure trigger
  button with `aria-expanded` and `aria-controls`.
- The stack trigger contains only the indicator, icon and title. Interactive
  header content belongs in `actions`, outside the trigger.
- Close and detach controls have localized accessible labels.
- Moving focus after a close, detach or collapse is the coordinator's job.

## Related

- [Tabs](./tabs.md)
- [Window](./window.md)
- [Accessibility](../accessibility.md)
