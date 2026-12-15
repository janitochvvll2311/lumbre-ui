# AGENTS.md

## Repository

Lumbre UI is a Lit 3 web-component library. It is a Bun workspace monorepo; the
lockfile is `bun.lock` and Bun is the only package manager.

- `packages/tokens` — DTCG design tokens, built to `tokens.css` / `base.css`.
- `packages/core` — base element, controllers and shared behavior. Has extra
  entry points at `@lumbre-ui/core/i18n`, `/modal`, `/phone`, `/history` and `/repl`.
- `packages/components` — all public `lm-*` components. One folder per component
  with a focused entry point in `package.json` (`@lumbre-ui/components/button`);
  `src/index.ts` is the aggregate entry.
- `packages/react` — React wrappers generated from the Custom Elements Manifest.
- `packages/vue` — Vue wrappers generated from the Custom Elements Manifest.
- `packages/router` — router package.
- `apps/site` — unified documentation site (port 5179). Routes: `/`, `/docs`.
  Each component docs page embeds its live default preview and configuration
  playground; the standalone `/playground` route is being retired entry by entry
  as components complete their DoD in `docs/component-dod.md`.
- `apps/homepage` — static project homepage deployed to GitHub Pages (no docs/playground).

Normative contracts live in `docs/` (English). `PLAN.md` and ADRs are Spanish.
Read `docs/api-guidelines.md`, `docs/accessibility.md`, `docs/testing.md`,
`docs/i18n.md` and `docs/responsive.md` before changing public behavior.

## Commands

```bash
bun install
bun run dev            # builds tokens, then the site at :5179 (source aliases)
bun run test           # alias for test:unit (happy-dom)
bun run test:browser   # builds tokens, then Chromium + Firefox + WebKit
bun run typecheck
bun run lint
bun run format
bun run build          # ordered full build
bun run size           # builds everything, then size-limit
bun run pack:check     # bun pm pack --dry-run for every package
```

CI (`.github/workflows/ci.yml`) runs all of the above plus `bun audit` and every
`check:*` script; keep it green before merging.

Standalone playground HMR is intentionally off because mobile browsers suspend
the page while the file picker is open. Use `bun run --cwd apps/site dev:hmr`
only on desktop.

Browser tests need Playwright engines once:
`bun x playwright install chromium firefox webkit`. On hosts where Playwright's
Chromium cannot run, set `CHROMIUM_PATH` or rely on `/usr/bin/chromium` when not
in CI.

Focused runs:

```bash
bun x vitest run --config vitest.config.ts packages/components/src/button/button.test.ts
bun run build:tokens
bun x vitest run --config vitest.browser.config.ts packages/components/src/button/button.browser.test.ts --browser.name=chromium
```

In tests, import via the workspace aliases — they resolve to **source**, not
`dist/`: `@lumbre-ui/components/button`, `@lumbre-ui/core`,
`@lumbre-ui/core/{i18n,modal,phone}` and `@test-utils`. Unit tests are happy-dom;
`*.browser.test.ts` run in real browsers (plus docs tests under
`apps/site/src/docs`). Browser tests cover SSR hydration via a `/__ssr-fixture`
plugin, so run them with the browser config, not the unit config.

Builds are order-sensitive: tokens → core → router → icons → components → CEM →
React → Vue → site. `dist/` is gitignored, but `size-limit` reads it, so
build the affected package before checking its budget.

## Generated files

Do not edit these by hand; regenerate and commit them with the source change:

- `packages/components/custom-elements.json` (`bun run build:cem`)
- `packages/components/src/icon/icons.generated.ts` (`bun run build:icons`)
- `packages/components/src/flag/flag-codes.generated.ts` and `flag/flags/*`
  (`bun run build:flags`)
- `packages/core/src/generated/*` (`bun run i18n:build`); `xliff/es.xlf` is
  updated by `i18n:extract` and then translated
- `packages/react/src/*` (`bun run build:cem && bun run react:generate`)
- `packages/vue/src/*` (`bun run build:cem && bun run vue:generate`)
- `apps/site/src/docs/generated/manifest.ts`
  (`bun run build:cem && bun run --cwd apps/site generate`)
- `apps/site/src/docs/generated/docs.ts`
  (`bun run --cwd apps/site generate`; renders `docs/` into the documentation site)

`check:cem`, `check:docs`, `check:i18n`, `check:react`, `check:vue`, `check:icons`
and `check:flags` regenerate into the working tree and fail via
`git diff --exit-code` on drift — commit regenerated output with the source.
`check:component-dod` validates `docs/component-dod.md` and fails when a
standalone playground entry whose components completed the manual DoD checklist
still remains in `PLAYGROUND_GROUPS`.

Adding a public component also means updating the manual entry lists in
`packages/components/vite.config.ts`, `packages/components/package.json`
(`exports` and `sideEffects`), `packages/components/src/index.ts`, the docs page,
the docs preview/playground mapping (`apps/site/src/docs/previews.ts` and
`apps/site/src/docs/component-pages.ts`), and a `.size-limit.json` budget.
Do not add new standalone `/playground` entries: live demos belong in the
component docs page, and existing standalone entries are removed once their
components complete the manual DoD checklist. Keep the section module/loader
while the docs page still embeds it; when `PLAYGROUND_PAGES` is empty, remove
`/playground` completely.

## Conventions and gotchas

- Every user-facing string goes through `msg()` from `@lumbre-ui/core/i18n` with
  an explicit, stable `id`. Add the Spanish target to `xliff/es.xlf`, run
  `bun run i18n:build`, and verify with `bun run check:i18n`.
- Lit 3, open shadow DOM. No `window`/`document` access in constructors, module
  scope or render paths (SSR smoke test covers this).
- Do not use `window.innerWidth` or `@media` for component layout. Use the
  documented `data-viewport` contract / `ViewportController`, container queries,
  tokens and logical CSS properties.
- Use design tokens, not hardcoded colors or spacing. Keep public members
  JSDoc-documented and mark internals `@internal`.
- Browser tests must reset `document.body`, theme and forced viewport after each
  test (`resetViewport()` from `@test-utils/viewport`). Use
  `expectAxeClean()` from `@test-utils/axe` for axe coverage.
- `.size-limit.json` is a per-entry brotli budget. Raise a limit only with a
  justification; do not add entries without a budget.
- Commits use Conventional Commits in English and DCO sign-off (`git commit -s`).
  PRs are squash-merged and CI must be green (lint, typecheck, unit, browser,
  build, `check:*`, size, pack).
- Changesets are deferred until `1.0.0`: do not add `.changeset` entries now.
  Bump every workspace in lockstep (including React/Vue peer deps) and run the
  manual `Release` workflow from `main`; see `docs/release.md`. Bun packs
  (`bun pm pack`), npm CLI publishes with OIDC provenance.
