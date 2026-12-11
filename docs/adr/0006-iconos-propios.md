# ADR 0006 — Set de iconos propio

- Fecha: 2026-12-11
- Estado: aceptado
- Decisores: equipo de Lumbre

## Contexto

`lm-icon` nació con un subconjunto de Lucide detrás de una API propia para no bloquear los componentes mientras se definía la identidad visual. Ese subconjunto cubre hoy las necesidades de los componentes publicados, pero mantiene una dependencia de terceros en el tarball y mezcla una geometría ajena con el resto del sistema visual.

El roadmap fija un set propio antes de `1.0`. La API pública (`name`, `label`, `size`, `flip` y `registerIcon`) ya es estable y no debe cambiar.

## Decisión

Lumbre mantiene su propio set de iconos originales:

- Los SVG fuente viven en `packages/components/scripts/icons/`.
- `bun run build:icons` valida y genera `packages/components/src/icon/icons.generated.ts`.
- Todos los iconos comparten un contrato visual:
  - lienzo de 24 × 24 con 3 px de margen;
  - trazo de 1.5 px con extremos y uniones redondeados;
  - `currentColor` como único color;
  - relleno solo para puntos pequeños;
  - sin degradados, filtros, texto incrustado ni formas rellenas.
- Los nombres publicados se conservan. Las compatibilidades `alert-triangle` → `triangle-alert` y `close` → `x` se resuelven en el registro.
- `registerIcon` sigue permitiendo que una app sustituya o añada iconos sin tocar el paquete.

## Alternativas consideradas

- **Mantener Lucide**: evita trabajo de dibujo, pero perpetúa una licencia y una geometría externas justo antes de congelar la API.
- **Depender de otro set de terceros**: cambia el problema de licencia y de estilo sin resolver la identidad propia.
- **Iconos generados solo desde un catálogo externo**: reduce el mantenimiento, pero impide controlar el contrato visual y el tamaño del bundle.
- **Fuente de iconos en tiempo de ejecución**: añade una petición de red y complica SSR y offline; el set publicado debe seguir siendo inline.

## Consecuencias

- Se elimina `lucide-static` del workspace y los avisos de Lucide de `THIRD_PARTY_NOTICES.md`.
- El tarball publica solo datos SVG generados, sin dependencias de iconos.
- Cada icono nuevo debe pasar la validación del generador y el test del contrato visual.
- El set se amplía solo cuando un componente o una receta lo necesiten; no se convierte en una librería de iconos generalista.
- La revisión visual de iconos forma parte del checklist de cambios en `lm-icon`.
