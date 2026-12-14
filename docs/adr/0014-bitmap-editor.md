# ADR 0014 — `lm-bitmap-editor` para edición raster real

## Estado

Aceptado.

## Contexto

`lm-image-editor` cubre edición no destructiva de una imagen (transformaciones,
recorte y ajustes) mediante un documento JSON. Hacen falta herramientas raster
reales que modifiquen píxeles, con efectos, historial y apertura/guardado.

## Decisión

- Se añade un elemento separado `<lm-bitmap-editor>` sobre `EditorShellElement`
  en lugar de convertir `lm-image-editor` en un editor dual.
- El canvas es la fuente de verdad; los trazos de pincel/goma y los efectos
  (grayscale, sepia, invert, blur 3×3) modifican `ImageData`.
- El historial guarda snapshots de píxeles (máximo 20) con undo/redo y reset al
  bitmap original.
- Abrir usa un input de archivo explícito y carga por `FileReader`; guardar emite
  `lm-save` con un `Blob` PNG cancelable y descarga si no se previene. No hay IO
  implícito.
- Las funciones de efecto se exportan puras en `bitmap-model.ts`.
- Se reutiliza `isSafeImageSource` para rechazar esquemas activos.

## Consecuencias

- Existen dos editores de imagen con responsabilidades claras: no destructivo
  (`lm-image-editor`) y raster (`lm-bitmap-editor`).
- El presupuesto y los tests de ambos quedan separados.
- Animaciones, capas y formatos adicionales de exportación quedan como trabajo
  futuro.
