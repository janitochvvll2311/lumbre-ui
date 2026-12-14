# ADR 0012 — `lm-vector-editor` y `lm-svg-editor`

## Estado

Aceptado.

## Contexto

La edición vectorial tiene dos problemas distintos: editar la fuente SVG de un
recurso con una vista previa segura y manipular objetos en un lienzo con
selección, transformaciones e historial. `lm-editor` ya aporta el chrome y los
estados compartidos, pero no impone un modelo de valor.

## Decisión

- Se publican dos elementos independientes:
  - `<lm-svg-editor>`: `value: string` con textarea y preview saneada como
    `<img src="data:image/svg+xml,...">`; nunca usa `innerHTML`.
  - `<lm-vector-editor>`: `value: VectorDocument` JSON con objetos `rect`,
    `ellipse` y `path`, selección, arrastre, resize, rotación, snapping de
    rejilla y ángulo, historial mediante `CommandHistory` de
    `@lumbre-ui/core/history`, y panel de objetos accesible.
- Ambos heredan de `EditorShellElement` y emiten `lm-input`, `lm-change` y
  `lm-save`; no persisten ni hacen IO.
- El saneado SVG es puro y DOM-free (`sanitizeSvgMarkup`) con allowlist de
  elementos/atributos, sin scripts, `foreignObject`, estilos inline, eventos ni
  referencias externas por defecto.
- La edición con teclado y el listado de objetos son la alternativa accesible
  al hit-testing por puntero; los helpers del modelo (`hitTest`, `moveObject`…)
  se exportan y se testean aparte.

## Consecuencias

- Ambas entradas tienen presupuesto propio y SSR determinista.
- Los consumidores pueden usar solo el modelo puro si no necesitan el elemento.
- El editor de imagen puede seguir el mismo patrón reutilizando `EditorShell`.
