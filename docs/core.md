# Core

Status: **normative** for components and apps.

`@lumbre-ui/core` contains the base element, controllers and shared utilities. It has no visual components.

## Base element

```ts
import { LumbreElement } from '@lumbre-ui/core';

export class LmExample extends LumbreElement {
  protected render() {
    return html`<slot></slot>`;
  }
}
```

## Registration

```ts
import { defineElement } from '@lumbre-ui/core';

defineElement('lm-example', LmExample);
```

`defineElement()` is idempotent and SSR-safe.

## Events

```ts
import { emit } from '@lumbre-ui/core';

emit(this, 'lm-open', { presentation: 'sheet' });
```

Events bubble, are composed and carry a typed `detail`. `LumbreElement` exposes the same helper as `this.emit(...)`.

## ViewportController

Reads the closest `data-viewport` and observes changes. If no attribute exists, it resolves from the window width.

```ts
private viewport = new ViewportController(this, { reflect: true });
```

- `current`: `desktop | tablet | mobile`.
- `mode`: `auto | desktop | tablet | mobile`.
- `subscribe(listener)`: called when the mode changes.
- `reflect`: writes `data-viewport` to the host for shadow CSS.

See [Responsive](../responsive.md).

## PresentationController

Chooses between an anchored popover and a modal sheet.

```ts
private viewport = new ViewportController(this);
private presentation = new PresentationController(this, {
  viewport: this.viewport,
});
```

Resolution:

1. explicit `presentation` (`popover` or `sheet`);
2. mobile mode → `sheet`;
3. container width below `sheetMinWidth` (448 px by default) → `sheet`;
4. otherwise → `popover`.

The effective value is reflected as `data-presentation` on the host. `setPresentation()` changes the explicit request.

## FormControlController

See [Form controls](./form-controls.md).

## OverlayController

Minimal open/close state with optional focus restoration.

```ts
private overlay = new OverlayController(this, { restoreFocus: true });
```

It does not position or trap focus; that belongs to the presentation layer.

## Utilities

| Utility | Description |
|---|---|
| `createId(prefix?)` | Unique id for ARIA relationships |
| `prefersReducedMotion()` | Reads `prefers-reduced-motion: reduce` |
| `prefersContrast()` | Reads `prefers-contrast: more` |
| `visuallyHiddenStyles` | CSSResult for visually hidden content |

```ts
static styles = [baseStyles, visuallyHiddenStyles];
```

## SSR

- No `window` or `document` access in constructors.
- Controllers guard browser APIs.
- `createId()` is client-side only for now; a hydration-stable strategy is pending.
