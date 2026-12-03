# Lumbre UI

Conjunto propio de Web Components basados en [Lit](https://lit.dev).

**Estado:** Fase 0 en curso. Scaffolding, tokens, core y `<lm-button>` listos; faltan calidad de browser, CEM y docs.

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
bun run dev          # playground
bun run test         # unit tests
bun run test:browser # Chromium + axe
bun run build
```

## Paquetes

- `@lumbre-ui/tokens` — tokens DTCG, `tokens.css`, `base.css` y `tokens.ts`.
- `@lumbre-ui/core` — `LumbreElement`, `defineElement`, `emit` y `ViewportController`.
- `@lumbre-ui/components` — componentes publicados; hoy incluye `lm-button`, `lm-icon` y `lm-spinner`.

## Licencia

MIT. Ver [LICENSE](./LICENSE).
