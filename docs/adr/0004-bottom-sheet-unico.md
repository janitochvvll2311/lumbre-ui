# ADR 0004 — Una sola primitiva para bottom sheets

- Fecha: 2026-12-07
- Estado: aceptado
- Decisores: equipo de Lumbre

## Contexto

`lm-dialog` admitía `layout="sheet"` y `lm-drawer` admitía `placement="bottom"`. Las dos superficies eran modales, usaban `<dialog>` en top layer, compartían foco atrapado, scroll lock, backdrop, Escape y restauración de foco, y ocupaban el ancho completo desde el borde inferior. La única diferencia real era la altura: el sheet del diálogo se ajustaba al contenido hasta 85dvh y el drawer usaba una altura fija.

Mantener ambos obliga a documentar dos APIs, dos eventos y dos caminos de tests para el mismo resultado. También deja la puerta abierta a que `lm-select`, `lm-dropdown` y `lm-menu` ganen una tercera variante pública de sheet.

## Decisión

Hay una sola primitiva pública de bottom sheet: `lm-drawer` con `placement="bottom"`.

- Los drawers `top` y `bottom` crecen con su contenido hasta `--lm-drawer-max-block` (85dvh por defecto).
- `size` solo aplica a `placement="start"` y `placement="end"`.
- `lm-dialog` usa `layout="dialog" | "task" | "fullscreen"` y ya no acepta `sheet`.
- La presentación `sheet` de `lm-select`, `lm-dropdown` y `lm-menu` sigue siendo una presentación interna de cada control, montada sobre la misma base modal. No se publica un `lm-sheet`.
- Tampoco se publican `lm-popup` ni `lm-popover` genéricos.

Esta decisión reemplaza solo la cláusula de `layout="sheet"` del ADR 0003; el resto de presentaciones adaptativas sigue vigente.

## Alternativas consideradas

- **Mantener ambos y diferenciarlos con detents, drag handle y swipe-to-dismiss.** Se pospone: hasta implementar esos comportamientos, siguen siendo el mismo componente con dos nombres.
- **Dejar los dos como alias.** Duplica documentación y hace que las apps elijan sin criterio.
- **Un `lm-sheet` genérico.** Pierde la semántica de borde del drawer y añade una tercera API para lo mismo.
- **Quitar `lm-drawer` y usar solo `lm-dialog layout="sheet"`.** El drawer cubre las cuatro direcciones y es el nombre natural para paneles anclados a un borde.

## Consecuencias

- Se elimina `layout="sheet"`, sus estilos y su animación de `lm-dialog` antes de `1.0.0`.
- `lm-drawer` gana altura automática y `--lm-drawer-max-block` para top/bottom.
- El playground, docs, CEM y tests dejan de ofrecer dos caminos para un bottom sheet.
- Si más adelante hacen falta detents o gestos, se implementan en `lm-drawer` como evolución de la única primitiva.
- Es un cambio incompatible, permitido antes de `1.0.0` y sin changeset según la política vigente.
