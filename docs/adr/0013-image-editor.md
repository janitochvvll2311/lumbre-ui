# ADR 0013 — `lm-image-editor` como consumidor de `EditorShell`

## Estado

Aceptado.

## Contexto

`lm-editor` y `EditorShellElement` se diseñaron para compartir chrome y estados
sin imponer un modelo de valor. El editor de imagen necesita un documento
propio distinto del string de código o del documento vectorial.

## Decisión

- `<lm-image-editor>` hereda de `EditorShellElement` y define
  `value: ImageEditorDocument` con `src`, `alt`, rotación, flips, zoom, recorte
  normalizado y ajustes de brillo/contraste/saturación.
- Las herramientas son controles nativos accesibles (botones, slider, select);
  no hay interacción dependiente de arrastre.
- El elemento no carga, recorta ni persiste archivos: el host aporta `src` y
  recibe el documento en `lm-save`. `isSafeImageSource()` rechaza esquemas
  activos antes de llegar a `<img src>`.
- Helpers puros exportados (`normalizeImageDocument`, `normalizeCrop`,
  `normalizeAdjustments`, `normalizeRotation`, `CROP_PRESETS`) se testean
  aparte.
- La preview usa transformaciones CSS y `clip-path` para el recorte; los
  estados vacío, origen no seguro y error de carga son mensajes visibles.

## Consecuencias

- El presupuesto queda separado del resto de editores y el componente es
  SSR-safe.
- La exportación raster (canvas/toBlob) queda fuera de v1; la app puede
  implementarla a partir del documento guardado sin cambiar la API del elemento.
