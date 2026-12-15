# Tree

Status: **experimental**.

`<lm-tree>` is a hierarchical list of `<lm-tree-item>` nodes with roving focus,
single or multiple selection and lazy expansion.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/tree';
```

## Examples

```html
<lm-tree label="Files">
  <lm-tree-item value="src" label="src" expanded>
    <lm-tree-item value="index" label="index.ts"></lm-tree-item>
    <lm-tree-item value="styles" label="styles.css"></lm-tree-item>
  </lm-tree-item>
  <lm-tree-item value="readme" label="README.md"></lm-tree-item>
</lm-tree>
```

Multiple selection:

```html
<lm-tree selection-mode="multiple" label="Permissions">
  <lm-tree-item value="read" label="Read"></lm-tree-item>
  <lm-tree-item value="write" label="Write"></lm-tree-item>
</lm-tree>
```

Lazy loading:

```html
<lm-tree id="lazy-tree">
  <lm-tree-item value="remote" label="Remote" has-children></lm-tree-item>
</lm-tree>
```

```ts
const tree = document.querySelector('#lazy-tree');
tree.addEventListener('lm-expand', (event) => {
  const { item } = event.detail;
  for (const child of fetchChildren()) {
    const node = document.createElement('lm-tree-item');
    node.value = child.id;
    node.label = child.name;
    item.append(node);
  }
});
```

## API

### `lm-tree`

| Attribute        | Property        | Type                         | Default  | Description        |
| ---------------- | --------------- | ---------------------------- | -------- | ------------------ |
| `selection-mode` | `selectionMode` | `none \| single \| multiple` | `single` | Selection behavior |
| `value`          | `value`         | `string`                     | `""`     | Selected value     |
| `label`          | `label`         | `string`                     | `""`     | Accessible name    |

Methods: `select(value, selected?)`, `selectedValues`.

Events:

| Event       | Detail              | Description                    |
| ----------- | ------------------- | ------------------------------ |
| `lm-change` | `{ value, values }` | Selection changed              |
| `lm-expand` | `{ item, value }`   | A lazy node needs its children |

### `lm-tree-item`

| Attribute      | Property      | Type      | Default | Description                         |
| -------------- | ------------- | --------- | ------- | ----------------------------------- |
| `value`        | `value`       | `string`  | `""`    | Node value                          |
| `label`        | `label`       | `string`  | `""`    | Node label                          |
| `disabled`     | `disabled`    | `boolean` | `false` | Disables the node                   |
| `expanded`     | `expanded`    | `boolean` | `false` | Expanded state                      |
| `has-children` | `hasChildren` | `boolean` | `false` | Shows a toggle before children load |
| `selected`     | `selected`    | `boolean` | `false` | Selected state                      |

Slots: default (nested items), `media`, `label`.

Parts: `row`, `toggle`, `media`, `label`, `group`.

Events: `lm-toggle` with `{ value, expanded }`.

## Keyboard

- `ArrowDown` / `ArrowUp`: previous/next visible node.
- `Home` / `End`: first/last visible node.
- `ArrowRight`: expand a collapsed node or focus its first child.
- `ArrowLeft`: collapse an expanded node or focus its parent.
- `Enter` / `Space`: select the focused node.

## Behavior

- Only visible nodes participate in roving focus.
- Expanding a `has-children` node without loaded children emits `lm-expand`.
- The host appends children to the event's `item`.
- `aria-level`, `aria-expanded`, `aria-selected` and `aria-disabled` are managed
  by the tree.
- Drag and drop and checkboxes are not part of this version.

## Accessibility

- The tree exposes `role="tree"` and each `lm-tree-item` exposes `role="treeitem"` with `aria-level`, `aria-expanded` and `aria-selected` state managed by the parent.
- Arrow Up/Down move the active node, Arrow Right expands or enters children, Arrow Left collapses or moves to the parent, and Home/End jump to the first or last visible node; disabled items are skipped.
- Enter and Space select in selection modes; disabled items are skipped.
- Lazy nodes with `has-children` announce their expandable state and emit `lm-expand` before loading children.
- Focus stays on the active tree item with a roving tabindex.
- The default tree name and expand/collapse toggle labels are localized through
  `msg()` (`Árbol`, `Expandir`, `Contraer` in Spanish); node labels come from the
  application.
- Row padding and nested group indentation use logical properties, so the tree
  mirrors in RTL and truncates long labels on narrow viewports.
- `prefers-reduced-motion` disables the toggle rotation transition.
- Forced-colors mode maps selected rows, focus rings and disabled nodes to
  `Highlight`, `HighlightText` and `GrayText`.
- Lazy-loading nodes expose their expandable state before children arrive.

## Related

- [List](./list.md)
- [Menu](./menu.md)
