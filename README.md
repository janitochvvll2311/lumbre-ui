# Lumbre UI

Conjunto propio de Web Components basados en [Lit](https://lit.dev).

**Estado:** Fase 0 fusionada. Fase 1 en curso: `lm-input` listo; le siguen el resto de controles de formulario. Pendientes de Fase 0: Firefox/WebKit, sitio de docs y Lucide.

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
bun run test:browser # Chromium + axe
bun run build
```

The playground is served at `http://0.0.0.0:5179` and through the HTTPS proxy at `https://lumbre.kolibsoftware.com/`.

## Paquetes

- `@lumbre-ui/tokens` — tokens DTCG, `tokens.css`, `base.css`, `tokens.js` y `tokens.d.ts`.
- `@lumbre-ui/core` — `LumbreElement`, `defineElement`, `emit` y `ViewportController`.
- `@lumbre-ui/components` — componentes publicados; hoy incluye `lm-button`, `lm-checkbox`, `lm-cluster`, `lm-grid`, `lm-icon`, `lm-input`, `lm-page-grid`, `lm-radio-group`, `lm-select`, `lm-slider`, `lm-spinner`, `lm-stack`, `lm-switch` y `lm-textarea`.

## Licencia

MIT. Ver [LICENSE](./LICENSE).
