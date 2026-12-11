# Responsive and viewport modes

Status: **normative**. The viewport mode is an inherited context, not `window.innerWidth`.

## 1. Contract

The host publishes the mode on `<html>` or on any ancestor:

```html
<html data-viewport="desktop|tablet|mobile" data-viewport-mode="auto|desktop|tablet|mobile"></html>
```

- `data-viewport-mode` is the requested mode (`auto` follows the width).
- `data-viewport` is the effective mode.
- The closest ancestor wins, so a subtree, a panel or an iframe can pin its own mode.
- A frame in `mobile` mode behaves like a phone even on a wide browser.

Default breakpoints:

| Constant      | Value   |
| ------------- | ------- |
| `TABLET_MIN`  | 700 px  |
| `DESKTOP_MIN` | 1100 px |

They are exported from `@lumbre-ui/core` and can be overridden by the host.

## 2. Core API

```ts
export const TABLET_MIN = 700;
export const DESKTOP_MIN = 1100;

export type Viewport = 'desktop' | 'tablet' | 'mobile';
export type ViewportMode = 'auto' | Viewport;

export function resolveViewport(
  mode: ViewportMode,
  width: number,
  breakpoints?: { tabletMin?: number; desktopMin?: number },
): Viewport;

export class ViewportController implements ReactiveController {
  current: Viewport;
  mode: ViewportMode;
}
```

- `ViewportController` reads the closest `[data-viewport]`.
- If absent, it resolves from width.
- It observes attribute changes and size changes.
- With `reflect`, it copies the effective mode to the host so shadow CSS can use `:host([data-viewport="mobile"])`.
- Do not use `:host-context`; support is not reliable across engines.

## 3. Tokens

Mode tokens change density and measurements only:

```css
[data-viewport='tablet'] {
  --lm-page-gutter: 1.25rem;
  --lm-sidebar-width: 15rem;
}

[data-viewport='mobile'] {
  --lm-control-height-md: 2.75rem;
  --lm-page-gutter: 1rem;
  --lm-content-max: 100%;
}
```

Do not scale typography by viewport. It harms legibility and zoom behavior.

## 4. Container queries

- Components and the app frame declare `container-type: inline-size`.
- Local layout uses the container width, not the viewport.
- Prefer named containers when a component can be nested:

```css
lm-card {
  container: card / inline-size;
}

@container card (min-width: 28rem) {
  .body {
    grid-template-columns: 1fr 1fr;
  }
}
```

## 5. Precedence

1. **Mode** for structural decisions (drawer vs sidebar, sheet vs popover).
2. **Container** for local adjustment and overflow.
3. **`@media`** only for system preferences: `prefers-reduced-motion`, `prefers-contrast`, `color-scheme`.

If mode and container disagree, mode wins for structure and the container still compresses the content.

## 6. Rules

- Components must not use `window.innerWidth`.
- Components must not use `@media` for internal layout.
- No `mobile`, `tablet` or `isMobile` props.
- The app frame sets `container-type: inline-size`.
- Iframes copy `data-viewport` and `data-viewport-mode` into their own document.
- A pinned mode is authoritative; do not recompute it from the iframe width.

## 7. Layout primitives

- `lm-page-grid`: page-level 12/8/4 column grid. Uses the inherited mode, not container queries.
- `lm-column`: vertical flow with a gap.
- `lm-row`: wrapping row.
- `lm-grid`: automatic columns based on container width.
- `lm-sidebar`: sidebar plus content, collapses to one column. Post-MVP.

`lm-column`, `lm-row` and `lm-grid` do not know about viewport modes; they use container queries. `lm-page-grid` is the exception because page structure is a mode decision.

## 8. Adaptive presentations

Overlay controls accept `presentation="auto|popover|sheet"`:

- `auto`: explicit value wins; otherwise mobile mode opens a sheet and everything else opens a popover. Set `sheetMinWidth` to opt into a local container breakpoint.
- `data-presentation` on the host reflects the effective presentation.
- The public contract is identical in both presentations.

`lm-dialog` uses `layout`:

- `dialog`: decision or confirmation, centered in every mode. Never fullscreen.
- `task`: large on desktop, fullscreen on mobile (mobile mode or container below 40rem).
- `fullscreen` and `sheet`: explicit variants.

`lm-tabs` uses horizontal scroll in narrow containers; it does not become a dropdown.

`lm-tooltip` exposes `trigger="hover|focus|click"`. It never becomes a modal.

Tables adapt to cards through the
[table ↔ cards recipe](./recipes/table-cards.md), not a modal.

## 9. SSR

- Render `data-viewport` in the initial HTML.
- For `auto`, an inline script in `<head>` can set the mode before first paint.
- The controller recalculates after hydration without changing markup.
- Overlay surfaces are client-only; the trigger and value render on the server.

## 10. Testing

- Each component in `desktop`, `tablet` and `mobile`.
- Narrow container on desktop.
- RTL in each mode.
- Nested overlays: select inside dialog in mobile.
- `forced-colors` and reduced motion.
- Visual captures per mode.

## 11. Examples

Pin a preview to mobile inside a desktop page:

```html
<section data-viewport="mobile">
  <lm-select label="Country">...</lm-select>
</section>
```

Force a popover regardless of mode:

```html
<lm-select presentation="popover">...</lm-select>
```

Force a task dialog:

```html
<lm-dialog layout="task" label="Edit account">...</lm-dialog>
```
