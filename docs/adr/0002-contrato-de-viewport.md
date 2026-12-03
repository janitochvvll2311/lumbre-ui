# ADR 0002 — Contrato de viewport y responsividad

- Fecha: 2026-12-03
- Estado: aceptado
- Decisores: equipo de Lumbre

## Contexto

Las apps de Lumbre viven dentro de marcos que pueden fijar un modo de viewport distinto del navegador. En Anthracite Panel los modos son `desktop`, `tablet` y `mobile`, con `auto` como selector. El panel publica el modo efectivo en `<html data-viewport>` y el solicitado en `<html data-viewport-mode>`. Un frame en modo mobile se comporta como un teléfono aunque el navegador sea ancho.

Por eso `@media` y `window.innerWidth` no sirven para el layout de las apps embebidas: el ancho real del navegador no refleja el modo lógico.

## Decisión

Lumbre adopta el contrato de Anthracite Panel:

```html
<html data-viewport="desktop|tablet|mobile"
      data-viewport-mode="auto|desktop|tablet|mobile">
```

- El atributo vale en `<html>` o en cualquier ancestro; el más cercano gana.
- Breakpoints por defecto: `700` y `1100`, exportados como constantes y configurables.
- `@lumbre-ui/core` exporta `resolveViewport()` y `ViewportController`.
- El modo decide la estructura; el ancho del contenedor decide el ajuste local.
- Los componentes usan container queries y tokens por modo; no leen `window` ni usan `@media` para su layout interno.
- Los iframes copian ambos atributos a su propio documento.
- `@media` queda reservado para preferencias del sistema: `prefers-reduced-motion`, `prefers-contrast` y `color-scheme`.

## Alternativas consideradas

- **Solo media queries**: no funciona cuando el marco fija un modo distinto del ancho del navegador.
- **Solo `window.innerWidth` en JS**: rompe el caso del frame mobile en un navegador ancho y provoca parpadeos.
- **Una prop `viewport` en cada componente**: obliga a la app a ramificar y duplica estado por toda la interfaz.
- **Un contrato distinto por app**: cada integración resolvería los modos a su manera y los componentes no serían portables.

## Consecuencias

- El host es responsable de calcular y publicar el modo; Lumbre ofrece el resolver y el observer.
- Los componentes deben probarse en los tres modos y con contenedores estrechos.
- El frame de la app necesita `container-type: inline-size`.
- En SSR, `data-viewport` va en el HTML inicial; para `auto`, un script inline en `<head>` evita el salto de layout.
- `lm-stack`, `lm-cluster` y `lm-grid` son las primitivas de layout del MVP; `lm-sidebar` llega después.
