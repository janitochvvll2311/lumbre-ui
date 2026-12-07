# ADR 0005 — Router propio con URLPattern

- Fecha: 2026-12-07
- Estado: aceptado
- Decisores: equipo de Lumbre

## Contexto

Lumbre no tiene router en la v1. Cuando las apps piloto necesiten navegación SPA, hay que decidir entre adoptar `@lit-labs/router` o construir un router propio pequeño sobre `LazyContentController`.

Este spike evalúa `@lit-labs/router@0.1.4` con los requisitos del proyecto: SSR desde el primer día, Baseline 2024/iOS 17.5+, API propia y mantenimiento a largo plazo.

## Evidencia del spike

- **Estado del paquete:** Lit Labs, con aviso explícito de que puede cambiar o dejar de mantenerse. Última publicación: `0.1.4`, 2025-02-14; ~22 meses sin release a la fecha del spike.
- **Tamaño:** 2,61 kB minificados / 1,19 kB gzip para `Router` + `Routes`, sin Lit.
- **URLPattern:** el paquete exige `URLPattern`. Es Baseline 2025, no Baseline 2024; Safari 17.5 y anteriores no lo soportan. Añadir `urlpattern-polyfill` supone ~18,3 kB minificados / 6,07 kB gzip.
- **SSR:** `router.js` ejecuta `location` en el top level. `import('@lit-labs/router/router.js')` falla en Node/Bun con `location is not defined`. `routes.js` sí importa en servidor, pero el entry práctico del router no es isomorfo.
- **API:** cubre rutas por `path` o `URLPattern`, parámetros, `outlet`, `goto`, `link`, `enter` async, fallback y propagación de prefijos anidados.
- **Huecos:** no incluye redirects, guards formales, scroll restoration, gestión de foco/anuncios, title/meta, data loading con estados, transiciones ni rutas tipadas. El contenido de la ruta inactiva no se renderiza, pero tampoco se cachea.
- **Integración:** no usa `LazyContentController`; un router propio sí puede hacerlo para montar la vista activa.

## Decisión

Se adopta un router propio y se descarta `@lit-labs/router` para la v1.

Cuando el router entre en alcance, crear un paquete opcional `@lumbre-ui/router` con:

- `RouterController`: URL/history, `popstate`, navegación, matching, params y foco.
- `RouteOutlet` o `RouterView`: monta la vista activa y puede usar `LazyContentController` para contenido diferido.
- MVP acotado: rutas planas, history mode, params, redirects, fallback 404, lazy template, foco y scroll restoration.
- **Matching con `URLPattern`**, el estándar web. Se usa la implementación nativa cuando existe y `urlpattern-polyfill` solo cuando falta.

La mantenibilidad y la alineación con la plataforma priman sobre el peso: el polyfill añade ~6,07 kB gzip en navegadores sin `URLPattern`, y se carga de forma condicional para no penalizar a los que ya lo soportan.

El router no se publica hasta validarlo con una app piloto. `LazyContentController` sigue siendo una primitiva de contenido, no de routing.

## Alternativas consideradas

- **Mantener `@lit-labs/router`:** API razonable y tamaño pequeño, pero Labs, sin releases recientes, dependencia de polyfill para iOS 17.5 y no isomorfo en SSR.
- **Híbrido: `Routes` de Lit Labs + `Router` propio:** mantiene la dependencia Labs y no resuelve el coste de mantenimiento a largo plazo.
- **Matching propio sin `URLPattern`:** evita el polyfill, pero duplica un estándar, añade casos límite y nos aleja de la plataforma. Descartado por mantenibilidad.
- **Router de terceros (Vaadin, etc.):** otra dependencia, otro modelo de ciclo de vida y menos control sobre foco, SSR y lazy content.
- **No tener router:** válido si las apps son páginas MPA; no cubre SPA.

## Consecuencias

- Hay que implementar y testear matching, history y accesibilidad del router.
- Se acepta el coste del polyfill de `URLPattern` (~6,07 kB gzip) solo en navegadores sin soporte nativo, con carga condicional.
- El router puede compartir `LazyContentController`, `ViewportController` y los patrones de foco del proyecto.
- No se escribe código de router hasta que una app lo necesite; este ADR queda en estado `aceptado`.
- La implementación tendrá su propio PR y tests de navegador antes de publicarse.
