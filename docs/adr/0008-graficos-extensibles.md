# ADR 0008 — Gráficos extensibles: un elemento, renderers registrados y core compartido

- Fecha: 2026-12-14
- Estado: aceptado
- Decisores: equipo de Lumbre

## Contexto

Fase 4 deja pendiente `lm-chart`. A diferencia de los componentes ya entregados,
un gráfico no es un elemento con una forma fija: es un marco con ejes, leyenda,
tabla accesible, estados y tooltip, sobre el que se dibujan tipos de marca muy
distintos (línea, barras, área, tarta, coropletas). El catálogo tiene que crecer
de forma aditiva, sin reabrir el elemento ni duplicar la accesibilidad, y sin que
un consumidor que solo usa barras pague por tarta o por mapas.

Al mismo tiempo, el repositorio ya tiene dos patrones que parecen incompatibles:

- **Core compartido**: `@lumbre-ui/core` con controllers, `lm-scrollbar` y
  utilidades puras; `lm-console`, `lm-prompt` y `lm-terminal` lo reutilizan.
- **Registry de motores**: `lm-code`, `lm-code-editor`, `lm-file-preview`,
  `lm-terminal` y `lm-editor` reciben motores externos con `id`, `priority`,
  precedencia de instancia y fallback seguro.

La pregunta era si el chart debía seguir un patrón de elementos independientes
(`lm-line-chart`, `lm-bar-chart`, `lm-pie-chart`) con un core común, o un único
elemento con renderers.

## Decisión

### Un solo elemento, tipos por renderer

`lm-chart` es el único elemento. El atributo `type` identifica un renderer, y los
tipos se publican como módulos opt-in que solo exportan objetos:

```ts
import '@lumbre-ui/components/chart';
import { registerChartRenderer } from '@lumbre-ui/components/chart';
import { lineChartRenderer } from '@lumbre-ui/components/chart/renderers/xy';

registerChartRenderer(lineChartRenderer);
```

El elemento posee el marco, las escalas, los ejes, la rejilla, la leyenda, la
tabla accesible, los estados de vacío, carga y error, y el tooltip. Los
renderers solo producen geometría: nunca texto, nunca `aria-*`, nunca nodos del
DOM. Así ningún renderer de terceros puede degradar la accesibilidad.

Ningún módulo se registra solo. Importar `renderers/xy` no tiene efectos; el
registro es una llamada explícita de la aplicación, tal como exige
[ADR 0007](./0007-contenido-agnostico.md) y [`docs/agnostic-content.md`](../agnostic-content.md).

### Core compartido, no herencia

El modelo de datos, las escalas y los helpers de tabla y leyenda son módulos
puros dentro del paquete (`chart-model.ts`, `chart-scale.ts`). Cuando otro
elemento los necesite —por ejemplo `lm-map`— se promueven a un subpath de
`@lumbre-ui/core`, igual que `core/phone`, `core/repl` o `core/history`.

No hay clase base pública de elemento: heredar variantes obligaría a congelar
una jerarquía de clases como API antes de `1.0.0` y rompería el tree-shaking.

### Regla de decisión

- **Misma interacción y misma accesibilidad → renderer** dentro de `lm-chart`.
- **Interacción distinta → elemento propio** que reutiliza el core.

Por eso un gráfico de regiones con datos (coropletas sobre polígonos
proyectados, sean geográficos o no) es un renderer `choropleth` con proyecciones opt-in, mientras que un mapa
interactivo con teselas, pan/zoom, capas y marcadores es `lm-map`, un elemento
separado que puede compartir escalas, leyenda y tabla.

### Reparto de módulos

| Entrada                                            | Contenido                                                             |
| -------------------------------------------------- | --------------------------------------------------------------------- |
| `@lumbre-ui/components/chart`                      | Elemento, contrato, registro, escalas lineales y de banda             |
| `@lumbre-ui/components/chart/renderers/xy`         | `line`, `bar`, `area`                                                 |
| `@lumbre-ui/components/chart/renderers/polar`      | `pie`, `donut`                                                        |
| `@lumbre-ui/components/chart/renderers/heatmap`    | `heatmap` (matriz categórica de series × categorías)                  |
| `@lumbre-ui/components/chart/renderers/choropleth` | `choropleth` (polígonos proyectados, no solo geográficos)             |
| `@lumbre-ui/components/chart/projections`          | Proyecciones opt-in para `choropleth` (`equirectangular`, `mercator`) |
| `@lumbre-ui/components/chart/renderers/all`        | Catálogo completo, para docs y playground                             |

## Alternativas consideradas

**Elementos independientes por tipo con un core interno.** Cada tipo tendría una
API exacta y no habría despacho por `type`, pero un tercero que quiera un tipo
nuevo tendría que heredar de una base pública o copiar la tabla accesible, la
leyenda y los estados. La accesibilidad se degradaría por deriva y el coste de
mantenimiento crecería con cada tipo.

**Ambos: elemento base más elementos por tipo.** Suena al mejor de los dos
mundos, pero duplica la superficie pública justo antes de congelar la API en
`1.0.0`: dos formas canónicas de hacer lo mismo, dos caminos de extensión y dos
conjuntos de tests de conformidad. Además, para aportar algo, el elemento por
tipo tendría que registrar su renderer, lo que contradice la regla de no
auto-registro.

**Un `lm-chart` con `type` y sin registry, con un `switch` interno.** Añadir un
tipo obligaría a modificar el elemento y a publicar una versión nueva del core;
un consumidor no podría aportar tipos propios.

## Consecuencias

- La accesibilidad, los tokens y los estados se implementan una vez.
- Añadir un tipo es un módulo nuevo, un registro explícito, una entrada de
  `exports`, un presupuesto de tamaño, tests de conformidad y documentación.
- El contrato de renderer es pequeño y estable: `layout()` puro, `hitTest()`
  opcional y `legend()` opcional.
- `type` es un `string`, así que un id desconocido no falla en compilación; el
  elemento muestra la tabla de datos y un mensaje, y avisa en desarrollo.
- Los tipos pesados o con dependencias (proyecciones, capas geográficas) quedan
  fuera del agregado y se cargan por subpath.
- `lm-map` y `lm-sparkline` podrán reutilizar el core sin heredar de `lm-chart`.
