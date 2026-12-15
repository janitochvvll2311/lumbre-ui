# ADR 0001 — Implementación propia, sin portar Shoelace

- Fecha: 2026-12-03
- Estado: aceptado
- Decisores: equipo de Lumbre

## Contexto

Shoelace está archivado y Web Awesome reserva parte de su catálogo para la versión premium. Lumbre nace para tener un conjunto propio de Web Components basados en Lit.

Shoelace es MIT, así que legalmente se podría forkear o portar código. Sin embargo, el objetivo no es solo tener componentes, sino controlar la arquitectura, el contrato de API, la accesibilidad y la evolución a largo plazo.

## Decisión

Lumbre se implementa desde cero. Shoelace se usa como referencia conceptual y de UX —patrones de API, enfoque de accesibilidad, organización de componentes y documentación—, pero no se copia ni se adapta su código.

`THIRD_PARTY_NOTICES.md` se reserva para dependencias reales como Lit, `@lit/localize`, `libphonenumber-js` o `urlpattern-polyfill`.

## Alternativas consideradas

- **Fork de Shoelace**: rápida paridad, pero hereda un build archivado, una API ajena y deuda que no controlamos.
- **Portar componentes puntuales**: menos trabajo inicial, pero mezcla estilos de implementación y obliga a mantener avisos y compatibilidad con código heredado.
- **Depender de Web Awesome**: evita el desarrollo, pero ata el proyecto a un catálogo con partes premium y a decisiones de terceros.

## Consecuencias

- Más trabajo inicial en la Fase 0 y en cada componente.
- Independencia total del código y de la licencia de Shoelace.
- Libertad para modernizar el uso de la plataforma (`<dialog>`, Popover, `ElementInternals`, `light-dark()`).
- La accesibilidad y el comportamiento hay que diseñarlos y probarlos desde cero, sin heredar implementaciones probadas.
- La inspiración sigue siendo válida: se pueden estudiar documentación, demos y patrones públicos, siempre sin copiar código.
