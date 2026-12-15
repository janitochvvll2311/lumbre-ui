# Lumbre UI

[![CI](https://github.com/lumbre-ui/lumbre-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/lumbre-ui/lumbre-ui/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@lumbre-ui/components?label=npm)](https://www.npmjs.com/package/@lumbre-ui/components)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Conjunto propio de Web Components basados en [Lit](https://lit.dev).

**Estado:** `0.1.1` publicado en npm con OIDC y provenance, y repositorio público. Fases 1–3.5 completadas; Fase 4 en curso y Fase 5 parcialmente iniciada. Router con SSR y rutas anidadas, wrappers React y Vue, sticky points y snapping reutilizable en core. `lm-calendar`, `lm-date-picker`, `lm-date-range-picker`, `lm-time-list`, `lm-time-picker`, `lm-timezone-list`, `lm-timezone-picker`, `lm-color-swatch`, `lm-color-picker`, `lm-dropzone`, `lm-file-picker`, `lm-file-icon`, `lm-file-preview`, `lm-code`, `lm-editor`, `lm-code-editor`, `lm-markdown` y `lm-chart` ya están implementados; queda la validación con apps piloto. `lm-combobox` se descartó a favor de `lm-select` o de la composición `lm-input` + `lm-popover` + `lm-list`. `main` está protegida y CI, Dependabot, secret scanning y CodeQL están activos.

- Paquetes previstos: `@lumbre-ui/*`
- Homepage: [lumbre-ui.github.io/lumbre-ui](https://lumbre-ui.github.io/lumbre-ui/)
- Etiquetas: `<lm-*>`
- Toolchain: Bun + Lit + TypeScript
- Plan completo: [PLAN.md](./PLAN.md)
- Decisiones: [PLAN.md §15](./PLAN.md#15-decisiones-de-diseño-y-proceso)
- Contratos y ADRs: [docs](./docs/README.md)
- Dirección visual: [docs/visual-direction.md](./docs/visual-direction.md)
- Contribución: [CONTRIBUTING.md](./CONTRIBUTING.md)
- Seguridad: [SECURITY.md](./SECURITY.md)

## Instalación

```bash
bun add @lumbre-ui/components @lumbre-ui/tokens
```

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/button';
```

Cada componente tiene su propio entry point (`@lumbre-ui/components/button`,
`@lumbre-ui/components/dialog`, …) para mantener el bundle pequeño. Los
paquetes se publican en lockstep bajo `@lumbre-ui/*`.

## Desarrollo

```bash
bun install
bun run dev          # unified site on 0.0.0.0:5179
bun run test         # unit tests
bun run test:browser # Chromium + Firefox + WebKit + axe
bun run build
```

El proceso de release está en [docs/release.md](./docs/release.md).

The site is served at `http://0.0.0.0:5179` and through the HTTPS proxy at `https://lumbre.kolibsoftware.com/` (VPN only). It exposes `/` as the landing index and `/docs` for guides, component pages, recipes, ADRs and the generated API reference. Each component page includes its live default example and embedded configuration playground. The standalone `/playground` route is transitional: entries are retired as their components complete the DoD in docs, and the route will be removed once none remain. Each legacy entry keeps a direct hash route while active, for example `http://0.0.0.0:5179/playground#/format-phone`.

Playground HMR is disabled by default: mobile browsers suspend the page while the native file picker is open, and reconnecting HMR can reload it when the user returns. Use `bun run --cwd apps/site dev:hmr` when hot reload is needed on desktop.

## Paquetes

- `@lumbre-ui/tokens` — tokens DTCG, `tokens.css`, `base.css`, `tokens.js` y `tokens.d.ts`.
- `@lumbre-ui/core` — `LumbreElement`, `defineElement`, `emit` y `ViewportController`.
- `@lumbre-ui/router` — `RouterController` sobre `URLPattern`, con polyfill condicional y navegación SPA.
- `@lumbre-ui/components` — componentes publicados; hoy incluye `lm-accordion`, `lm-alert`, `lm-badge`, `lm-breadcrumb`, `lm-button`, `lm-calendar`, `lm-card`, `lm-chart`, `lm-checkbox`, `lm-code`, `lm-code-editor`, `lm-color-picker`, `lm-editor`, `lm-color-swatch`, `lm-column`, `lm-date-picker`, `lm-date-range-picker`, `lm-details`, `lm-dialog`, `lm-divider`, `lm-drawer`, `lm-dropzone`, `lm-empty-state`, `lm-field`, `lm-file-picker`, `lm-file-icon`, `lm-file-preview`, `lm-flag`, `lm-form`, `lm-format-bytes`, `lm-format-date`, `lm-format-number`, `lm-format-phone`, `lm-grid`, `lm-icon`, `lm-input`, `lm-list`, `lm-markdown`, `lm-menu`, `lm-option`, `lm-page-grid`, `lm-pagination`, `lm-panel`, `lm-panel-zone`, `lm-panel-group`, `lm-phone-input`, `lm-popover`, `lm-progress`, `lm-radio`, `lm-radio-group`, `lm-relative-time`, `lm-row`, `lm-scrollbar`, `lm-select`, `lm-skeleton`, `lm-slider`, `lm-spinner`, `lm-switch`, `lm-table`, `lm-tabs`, `lm-textarea`, `lm-time-list`, `lm-time-picker`, `lm-timezone-list`, `lm-timezone-picker`, `lm-toast`, `lm-tooltip`, `lm-tree`, `lm-tree-item` y `lm-window`.
- `@lumbre-ui/react` — wrappers React generados desde el Custom Elements Manifest, con props tipadas y eventos `onLm*`.
- `@lumbre-ui/vue` — wrappers Vue generados desde el Custom Elements Manifest, con slots nativos y eventos `@lm-*`.

## Licencia

MIT. Ver [LICENSE](./LICENSE).
