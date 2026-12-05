# Lumbre UI

Conjunto propio de Web Components basados en [Lit](https://lit.dev).

**Estado:** Fase 1 completada. Formularios, primitivas de layout y `lm-page-grid` entregados. Deuda de Fase 0 pendiente: Firefox/WebKit, SSR smoke, `size-limit`, utilidades de test y fixtures, helper de Playwright de viewport, sitio de docs, Lucide, catálogos de `@lit/localize` y protección de `main`. La API de extensión de formularios está en curso en la feature «API de extensión para formularios». Siguiente: Fase 2 — Overlays.

- Paquetes previstos: `@lumbre-ui/*`
- Etiquetas: `<lm-*>`
- Toolchain: Bun + Lit + TypeScript
- Plan completo: [PLAN.md](./PLAN.md)
- Decisiones: [PLAN.md §15](./PLAN.md#15-decisiones-de-diseño-y-proceso)
- Contratos y ADRs: [docs](./docs/README.md)
- Dirección visual: [docs/visual-direction.md](./docs/visual-direction.md)
- Contribución: [CONTRIBUTING.md](./CONTRIBUTING.md)
- Seguridad: [SECURITY.md](./SECURITY.md)

## Desarrollo

```bash
bun install
bun run dev          # playground on 0.0.0.0:5179
bun run test         # unit tests
bun run test:browser # Chromium + Firefox + WebKit + axe
bun run build
```

The playground is served at `http://0.0.0.0:5179` and through the HTTPS proxy at `https://lumbre.kolibsoftware.com/` (VPN only).

## Paquetes

- `@lumbre-ui/tokens` — tokens DTCG, `tokens.css`, `base.css`, `tokens.js` y `tokens.d.ts`.
- `@lumbre-ui/core` — `LumbreElement`, `defineElement`, `emit` y `ViewportController`.
- `@lumbre-ui/components` — componentes publicados; hoy incluye `lm-button`, `lm-checkbox`, `lm-cluster`, `lm-grid`, `lm-icon`, `lm-input`, `lm-option`, `lm-page-grid`, `lm-radio`, `lm-radio-group`, `lm-select`, `lm-slider`, `lm-spinner`, `lm-stack`, `lm-switch` y `lm-textarea`.

## Licencia

MIT. Ver [LICENSE](./LICENSE).
