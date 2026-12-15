# Browser and runtime support

Status: **normative**. The baseline is deliberately modern; polyfills are exceptions, not the default.

## 1. Browsers

- Last two stable versions of Chrome, Edge, Firefox and Safari.
- iOS Safari 17.5+.
- No Internet Explorer, no legacy Edge.
- Baseline 2024 features are allowed without polyfill.

## 2. Runtime and tooling

| Tool       | Version                                     |
| ---------- | ------------------------------------------- |
| Bun        | 1.4+                                        |
| Node.js    | 22.14+ only for OIDC publishing via npm CLI |
| TypeScript | 5.x                                         |
| Target     | ES2022                                      |
| Lit        | `^3` (peer dependency)                      |

Package manager: Bun. The lockfile is `bun.lock`; no other lockfiles are committed.

Publishing uses npm CLI only in the release job, with GitHub Actions OIDC and provenance from the public repository. No long-lived npm token is stored in the repository.

## 3. Platform features

Allowed without polyfill:

- `ElementInternals` and form-associated custom elements.
- Popover API.
- `<dialog>`.
- `light-dark()`.
- `:state()` custom states.
- `adoptedStyleSheets`.
- Container queries.
- `prefers-reduced-motion`, `prefers-contrast`, `forced-colors`.

Overlay positioning uses no external dependency: the core `FloatingController`
computes viewport-aware positions, clamps to viewport margins and handles RTL.
Any feature that is not Baseline widely available at release time needs a
documented graceful fallback.

## 4. Polyfill policy

- Default: no global polyfills.
- If a required feature cannot degrade gracefully, a scoped polyfill is allowed as a documented exception.
- The exception must include: affected browsers, bundle cost, test coverage and removal plan.
- Polyfills are never injected globally by the library.

## 5. SSR frameworks

Validated first:

- Astro.
- Next.js App Router.

Validated after the wrappers exist:

- Nuxt.
- SvelteKit.

## 6. Test matrix

- Chromium, Firefox and WebKit via Playwright.
- Viewport modes: `desktop`, `tablet`, `mobile`.
- Narrow and wide containers.
- Light and dark themes.
- `forced-colors` and reduced motion.
- RTL.

## 7. Unsupported

- Internet Explorer.
- Browsers without custom elements v1.
- Browsers without shadow DOM.
- JavaScript disabled for interactive components. Static markup renders, but overlays and form controls need JavaScript.

## 8. Evaluating a new feature

Before adopting a platform feature:

1. Check Baseline status.
2. Decide whether a graceful fallback exists.
3. Estimate bundle and test cost.
4. Document the decision in the relevant ADR or contract.
5. Add the test to the matrix.
