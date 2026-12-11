# Server-side rendering

Status: **normative**. Every component must render on the server and hydrate without mismatch.

## 1. Goals

- Render usable markup without JavaScript.
- Hydrate without layout shift or console errors.
- Keep the same component API on server and client.
- Support declarative shadow DOM.
- Work with Astro and Next.js App Router first.

## 2. Constraints

- No `window`, `document` or `matchMedia` access in constructors or module scope.
- Use `isServer` guards for browser-only work.
- Generate IDs deterministically or use a hydration-safe ID strategy.
- Do not read the viewport during render; use CSS and the inherited mode.
- Do not render different DOM structures on server and client.

## 3. Rendering flow

1. The host renders the component with `@lit-labs/ssr`.
2. Declarative shadow DOM is emitted with the component styles.
3. The client imports `@lit-labs/ssr-client`.
4. Lit hydrates the existing DOM instead of re-rendering it.

## 4. Hydration

- Hydration must not add or remove top-level nodes in the shadow root.
- Client-only surfaces (overlay panels) mount after hydration, inside a stable container.
- If a surface needs a different element on mobile, keep the tag stable and change behavior, not the tag.
- Validate the hydration boundary in Phase 1 with the select overlay.

## 5. Viewport

- The host renders `data-viewport` and `data-viewport-mode` in the initial HTML.
- For `auto`, an inline script in `<head>` may set the mode before first paint.
- Components use the inherited attribute; they do not compute layout from `window.innerWidth`.
- A mismatch between server and client mode must not change the markup, only CSS and behavior after hydration.

## 6. Overlays

- The trigger and its selected label render on the server when the element has a
  `value`; the raw value is used because slotted `<option>` labels are not
  available to the element instance during SSR.
- Without `value`, the server renders the placeholder; the first option is
  selected on the client after hydration.
- `aria-expanded="false"` is present initially.
- The overlay surface mounts on the client.
- Options remain in the light DOM; they are not displayed until slotted into the surface.
- Focus is never moved during hydration.

## 7. Localization

- The server resolves the request or `lang` for metadata, but catalogs are
  client-only; server markup uses the source locale (`en`) until hydration.
- `@lit/localize` runs in runtime mode on the client.
- The initial HTML carries the correct `lang` and `dir`.
- Do not load locale modules during SSR.

## 8. Forms

- Form-associated components hydrate with their initial value.
- `ElementInternals` is set up on connect.
- Validation state is not rendered until the client is ready.
- Reset and restore callbacks must be safe on the server.

## 9. Framework integration

Astro:

```astro
---
import "@lumbre-ui/components/button";
---
<lm-button>Save</lm-button>
```

Next.js App Router:

- Import component registration in a client boundary.
- Render the custom element in the server component.
- Do not access browser APIs in the server component.

Nuxt:

```vue
<script setup lang="ts">
import { Button } from '@lumbre-ui/vue';
</script>

<template>
  <Button>Save</Button>
</template>
```

The wrapper renders the custom element tag on the server. Element properties
are applied on the client after hydration; use native attributes for values
that must be present in the first response.

These adapters reuse the renderers covered by the test suite: Astro uses
`@lit-labs/ssr`, Next.js uses the React wrappers and Nuxt uses the Vue wrappers.
No extra framework-specific fixture is needed for the server markup contract.

## 10. Testing

- SSR smoke test for every component in `packages/components/src/ssr.test.ts` (Node + `@lit-labs/ssr`).
- Deterministic render test for every component: reset the id counter, render
  twice and compare the exact markup.
- Framework SSR tests for `@lumbre-ui/react` and `@lumbre-ui/vue`: the wrappers
  render tags, children and native slots without browser globals.
- Hydration test: no mismatch warnings, no duplicated nodes, no lost focus. The
  browser suite in `packages/components/src/ssr-hydration.browser.test.ts`
  hydrates every fixture and preserves server nodes and shadow-root children.
  It covers initial form values, focus, client-only overlays and property-driven
  components such as `lm-table`.
- Overlay test: trigger renders on the server, surface mounts on the client.
- Viewport test: correct `data-viewport` in the initial HTML.

## 11. Known limitations

- No streaming hydration in v1.
- Locale modules are loaded on the client.
- Declarative shadow DOM support depends on the host framework.
- Interactive components require JavaScript; the library does not ship native fallbacks.
