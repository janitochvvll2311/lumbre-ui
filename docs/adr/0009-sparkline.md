# ADR 0009 — `lm-sparkline` como elemento independiente

## Estado

Aceptado.

## Contexto

`lm-chart` resuelve gráficos accesibles con ejes, leyenda, tooltip y tabla. En
celdas, métricas y texto inline hace falta una tendencia mucho más pequeña, sin
chrome ni interacción de lectura, y que no cargue el presupuesto de `lm-chart`.

## Decisión

- `lm-sparkline` es un elemento propio (`<lm-sparkline>`) en
  `@lumbre-ui/components/sparkline`, no un `type` de `lm-chart`.
- Reutiliza `chart-model.ts` (`ChartSpec`, `seriesPoints`, `isEmptySpec`,
  `collectValues`) y `chart-scale.ts` (`linearScaleFactory`, `bandScaleFactory`)
  sin registrar renderers ni escalas.
- Superficie mínima: `type` (`line`, `area`, `bar`), `values`, `min`, `max`,
  `label`, `value-label`, `error`, `empty-text` y `error-text`.
- No tiene ejes, rejilla, leyenda, tooltip, tabla ni foco de teclado. El nombre
  accesible sale de `value-label`, `label` o un fallback localizado.
- Los estados de vacío y error son texto visible; el error usa `role="alert"`.
- El modo de color forzado usa colores del sistema.

## Consecuencias

- `lm-chart` mantiene su contrato y su presupuesto sin cambios.
- `lm-sparkline` tiene presupuesto propio y una API pequeña y presentacional.
- El modo en vivo (heartbeat) queda fuera de esta versión y sigue en el
  backlog.
