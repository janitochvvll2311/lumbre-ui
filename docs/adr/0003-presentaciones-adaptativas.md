# ADR 0003 — Presentaciones adaptativas de overlays

- Fecha: 2026-12-03
- Estado: aceptado
- Decisores: equipo de Lumbre

## Contexto

Algunos controles no pueden tener la misma presentación en todos los viewports. Un `select` o un `combobox` funcionan bien como popover anclado en desktop, pero en mobile necesitan una superficie modal con filas grandes, búsqueda y foco atrapado. Duplicar el componente en dos versiones fragmenta la API, los eventos y la accesibilidad.

## Decisión

Un solo componente, con un contrato semántico único y una presentación intercambiable:

```html
<lm-select presentation="auto"></lm-select>
```

- `presentation` acepta `auto`, `popover` o `sheet`.
- `auto` resuelve así:
  1. `presentation` explícito.
  2. `data-viewport="mobile"` → sheet.
  3. Solo si el consumidor configura `sheetMinWidth`: contenedor menor que ese ancho → sheet.
  4. Resto → popover.
- `lm-open` incluye `detail.presentation`; `data-presentation` en el host refleja la presentación efectiva.
- El contrato no cambia: mismas propiedades, eventos, slots, partes y comportamiento de formulario.
- El núcleo es compartido: `ListboxController`, `FloatingController` y `PresentationController`.
- Dos adaptadores con el mismo listbox interno: popover (`<div popover="auto">`) y sheet (`<dialog>` modal), ambos en top layer.
- La superficie del overlay se monta en cliente; el trigger y el valor se renderizan en servidor.

**Diálogo.** No usa `presentation`; usa `layout`:

- `dialog`: decisión o confirmación, centrado en todos los modos. Nunca pasa a pantalla completa.
- `task`: formulario o información compleja, grande en desktop y pantalla completa en mobile.
- `fullscreen` y `sheet`: variantes explícitas.

**Tabs.** Scroll horizontal en contenedores estrechos; no se convierten en dropdown.

**Tooltip.** No se convierte en modal; expone `trigger="hover|focus|click"`.

**Tabla.** La adaptación tabla ↔ tarjetas es una receta responsive, no un overlay.

## Alternativas consideradas

- **Dos componentes (`lm-select` y `lm-select-sheet`)**: duplica API, eventos, accesibilidad y obliga a la app a ramificar.
- **Siempre modal**: pierde la eficiencia del popover en desktop y tablet.
- **Siempre popover**: objetivos pequeños, teclado virtual y problemas de scroll en mobile.
- **Composición externa con `lm-popover` y `lm-sheet`**: demasiado cableado para el caso común y fácil de implementar mal.
- **Una prop `mobile`**: el modo ya es contexto heredado; una prop por componente lo duplica.

## Consecuencias

- Cada control con overlay necesita dos suites de test, pero una sola suite de teclado y ARIA.
- Los overlays anidados son un caso obligatorio: select dentro de diálogo en mobile.
- Hay que validar el límite de hidratación de Lit SSR en Fase 1.
- El sheet requiere foco atrapado, backdrop, scroll lock, safe-area y `dvh`.
- Las partes (`trigger`, `surface`, `listbox`, `option`, `backdrop`, `header`, `search`, `footer`) deben existir en ambas presentaciones.
- `placement` solo aplica a popover y se documenta como ignorado en sheet.

## Actualización 2026-12-07

El breakpoint por contenedor deja de aplicarse por defecto. Un select estrecho
dentro de una tarjeta en desktop abría un sheet modal, lo que rompía la
expectativa de «dropdown en desktop» y no seguía el modo de viewport. `auto`
queda determinado por el viewport y `sheetMinWidth` pasa a ser una opción
explícita para quien necesite un breakpoint local.
