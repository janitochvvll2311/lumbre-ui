# ADR 0010 — `lm-media-player` con adapters de streaming opt-in

## Estado

Aceptado.

## Contexto

Los reproductores de audio y vídeo necesitan controles accesibles, subtítulos,
capítulos y reproducción progresiva. HLS y DASH añaden dependencias pesadas y
MSE específico del navegador; DRM añade otra capa que no está validada con las
apps piloto.

## Decisión

- El nombre público es `<lm-media-player>`; `lm-player` se descarta por
  ambiguo.
- `<video>` y `<audio>` nativos son la superficie de reproducción. El elemento
  añade controles propios, pistas de texto y capítulos.
- El componente no incluye HLS ni DASH. Cada protocolo vive en un subpath
  opt-in (`media-player/hls`, `media-player/dash`) con peers opcionales
  (`hls.js`, `dashjs`), presupuesto propio y recuperación de red acotada.
- La selección de calidad se expone solo cuando el adapter reporta niveles.
- El adapter se asigna en la instancia (`player.adapter = ...`); importar un
  módulo nunca registra nada ni carga el motor.
- Sin DRM en v1. La aplicación sigue siendo responsable de la fuente y de las
  preferencias persistentes.

## Consecuencias

- El agregado y el elemento no pagan el coste de los motores de streaming.
- Los adapters se pueden probar de forma aislada con un contrato pequeño.
- DRM y la gestión avanzada de pistas quedan como trabajo futuro, no como
  deuda oculta dentro del elemento.
