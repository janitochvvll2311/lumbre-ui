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

Inside a panel zone with rich tab content:

```html
<lm-panel-zone label="Files">
  <lm-panel name="index" heading="index.ts">
    <span slot="header">
      <strong>index.ts</strong>
      <small>edited</small>
    </span>
    <lm-icon slot="icon" name="code"></lm-icon>
    <lm-badge slot="actions" tone="primary" pill>3</lm-badge>
    <p>Panel body.</p>
  </lm-panel>
</lm-panel-zone>
```

A zone generates each tab from the panel. The `header` slot accepts arbitrary
content and replaces the default tab label, which is the panel `heading`. The
`icon` and `actions` slots wrap that content with media and trailing controls.
When the panel leaves the zone, the nodes move back to the panel.

## API

### Attributes and properties

| Attribute     | Property      | Type                          | Default      | Description                           |
| ------------- | ------------- | ----------------------------- | ------------ | ------------------------------------- |
| `name`        | `name`        | `string`                      | `""`         | Identifier used by coordinators       |
| `heading`     | `heading`     | `string`                      | `""`         | Default header title                  |
| `icon`        | `icon`        | `string`                      | `""`         | Icon name rendered through `lm-icon`  |
| `panel-mode`  | `panelMode`   | `standalone \| tab \| window` | `standalone` | Mode controlled by the parent         |
| `selected`    | `selected`    | `boolean`                     | `false`      | Selection in tab mode                 |
| `labelled-by` | `labelledBy`  | `string`                      | `""`         | ID of the controlling tab or trigger  |
| `lazy`        | `lazy`        | `boolean`                     | `false`      | Defers content until first selection  |
| `closable`    | `closable`    | `boolean`                     | `false`      | Shows the close control               |
| `detachable`  | `detachable`  | `boolean`                     | `false`      | Shows the detach control              |
| `relocatable` | `relocatable` | `boolean`                     | `false`      | Shows the relocation drag handle      |
| `reorderable` | `reorderable` | `boolean`                     | `false`      | Shows the in-zone reorder drag handle |
| `collapsible` | `collapsible` | `boolean`                     | `false`      | Shows the collapse control            |
| `collapsed`   | `collapsed`   | `boolean`                     | `false`      | Collapses the content                 |
| `no-header`   | `noHeader`    | `boolean`                     | `false`      | Hides the header entirely             |

### Slots

| Slot      | Description                |
| --------- | -------------------------- |
| default   | Panel content              |
| `header`  | Replaces the default title |
| `icon`    | Replaces the default icon  |
| `actions` | Extra header actions       |

### Parts

| Part          | Description            |
| ------------- | ---------------------- |
| `base`        | The panel surface      |
| `header`      | The panel header       |
| `drag-handle` | The relocation handle  |
| `icon`        | The icon wrapper       |
| `title`       | The default title      |
| `actions`     | Header actions wrapper |
| `collapse`    | Collapse control       |
| `detach`      | Detach control         |
| `close`       | Close control          |
| `content`     | The content wrapper    |

### Events

| Event                       | Detail                | Description               |
| --------------------------- | --------------------- | ------------------------- |
| `lm-panel-close`            | `{ name }`            | Pure close notification   |
| `lm-panel-detach`           | `{ name }`            | Pure detach notification  |
| `lm-panel-collapse-request` | `{ name, collapsed }` | Cancelable local collapse |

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
- The panel header is hidden in tab mode.
- `lazy` defers light DOM content until `selected` becomes true.
- Close and detach controls are only shown when explicitly enabled.
- `relocatable` and `reorderable` show the grip handle; only a parent panel
  group or panel zone enables the actual gesture.
- In a reorderable zone, dragging a tab moves the panel. Interactive
  controls inside the header never start a drag.
- The `header`, `icon` and `actions` slots are the rich header contract. A panel
  zone adopts those nodes into its tab and restores them when the panel leaves
  the zone.
- A coordinator such as `lm-tabs`, a panel zone or a panel group decides what to
  do with each event. Close and detach have no default implementation.

## Accessibility

- Standalone panels with a heading are labelled regions.
- Tab panels keep `role="tabpanel"` and `aria-labelledby`.
- Collapse controls expose `aria-expanded`.
- Close and detach controls have localized accessible labels.
- Moving focus after a close, detach or collapse is the coordinator's job.
- Collapse/expand, detach and close labels are localized through `msg()`
  (`Contraer`/`Expandir`, `Desacoplar`, `Cerrar` in Spanish) and update with the
  locale; headings and content come from the application.
- Header, content and controls use logical padding and inline layout, mirroring
  in RTL and staying inside narrow containers; collapsed panels hide content and
  reflect `aria-expanded`.
- `prefers-reduced-motion` disables both the chevron and relocation transitions.
  Forced-colors mode maps header borders and control focus to `CanvasText` and
  `Highlight`.

## Related

- [Tabs](./tabs.md)
- [Window](./window.md)
- [Accessibility](../accessibility.md)
