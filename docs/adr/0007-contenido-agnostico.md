# ADR 0007 — Contenido agnóstico, editores y Markdown L1

- Fecha: 2026-12-12
- Estado: aceptado
- Decisores: equipo de Lumbre

## Contexto

`lm-file-icon` y `lm-file-preview` establecieron un patrón de contenido
agnóstico: datos planos y metadatos, resolvers puros, renderers extensibles,
fallback seguro y cero IO implícito. Ese patrón hay que aplicarlo ahora a código,
editores y Markdown, con tres problemas nuevos.

Primero, `lm-code` y `lm-editor` comparten resolución de lenguaje, tokens y
superficie de código, pero no comparten modelo de valor. Un editor de texto
trabaja con un `string`; uno de imagen trabaja con una fuente, un transform y un
crop. Un único componente con `value: unknown` y `mode` obligaría a una API
ambiguamente tipada.

Segundo, `packages/components/src/index.ts` re-exporta todos los entries. Cualquier
import estático alcanzable desde el agregado lo paga todo consumidor del paquete.
`marked`, un motor de CodeMirror o un catálogo grande de gramáticas no pueden
vivir en un import que el agregado arrastre, ni como peer opcional ni como
dependencia empaquetada.

Tercero, el parseo de Markdown tiene un espectro enorme de fidelidad. Empezar con
un parser completo de CommonMark retrasa el componente; empezar con un parser
ingenuo obliga a reescribirlo. Hace falta un contrato estable entre parser y
renderer.

## Decisión

### Patrón de contenido agnóstico

Todo componente de contenido sigue estas reglas, documentadas en
[`docs/agnostic-content.md`](../agnostic-content.md):

- Entradas planas y metadatos opcionales; sin modelos de framework.
- Resolución con helpers puros exportados.
- Cero IO implícito; si hace falta, el host posee y libera el recurso.
- Motores enchufables por instancia o registro, con fallback seguro.
- Render con plantillas Lit; nada de HTML no confiable.
- Motores opcionales en subpaths fuera del entry agregado.
- SSR-safe.

### Componentes

- **`lm-code`**: presentacional y de solo lectura. `code` más `language`,
  `name` o `mimeType`; `resolveCodeLanguage()`; modelo de tokens y registry de
  highlighters; catálogo de highlighters en un entry opt-in que no se registra
  solo.
- **`lm-editor`**: capa fina pública. Chrome, estados (`readonly`, `dirty`,
  `loading`, `error`), slots `header`, `toolbar`, `surface`, `status` y
  `actions`, y un evento `lm-save`. Sin `value`, sin lenguaje y sin motor.
- **`lm-code-editor`**: editor de texto y código con `value`, selección, dirty,
  numeración y adapters de motor. El adapter interno de `<textarea>` es el
  fallback; CodeMirror, Monaco u otros motores los registra la app.
- **`lm-image-editor`**: futuro consumidor del mismo shell. No entra en esta
  versión; su modelo de valor es distinto y no se fuerza dentro de
  `lm-code-editor`.
- **`lm-markdown`**: renderer de un AST neutral con un parser propio L1. Sin
  `marked`.

`EditorShell` y la superficie de código son módulos privados compartidos. Los
elementos públicos se registran por separado; ninguno hereda del elemento
`lm-editor` para no arrastrar su slot `surface`.

### Markdown

- El AST es el contrato: bloques e inline tipados, con nodos de HTML reservados
  y un nodo `unknown` para degradar sin perder contenido.
- El parser integrado cubre **L1**, un subconjunto documentado de CommonMark
  0.31.2. La sintaxis no soportada se degrada a texto.
- **L2** es cumplimiento completo de CommonMark 0.31.2, medido a nivel de AST con
  las extensiones desactivadas. Es roadmap, no parte de esta versión.
- **L3** es enriquecimiento propio (GFM-inspired, IDs, callouts, metadatos de
  fences, interceptación de enlaces), también roadmap.
- HTML crudo siempre se escapa; enlaces e imágenes pasan por allowlist.
- El parser es DOM-free y SSR-safe.
- Un adapter de otro parser puede implementar el mismo AST, pero no es una
  dependencia del paquete.

### Dependencias opcionales

`marked`, los motores de edición y los catálogos de gramáticas viven en subpaths
opt-in como `@lumbre-ui/components/code/highlighters`. No se re-exportan desde
`src/index.ts`, no se registran por efecto secundario y tienen su propio
presupuesto de tamaño.

## Alternativas consideradas

- **Un único `lm-editor` con `value` y `mode`.** Ahorra nombres, pero mezcla
  strings, imágenes y documentos de motores externos en un union type que ninguna
  especialización quiere. Se descarta.
- **`lm-editor` como editor de texto y nada más.** Deja fuera la edición de
  imagen y hace que el shell no sea reutilizable. Se descarta.
- **Empaquetar `marked`.** Fidelidad inmediata, pero suma peso al agregado o
  rompe a quien no lo instala. Se descarta para L1.
- **Parser L1 ingenuo y reescritura para L2.** Menos trabajo inicial, pero tira el
  parser y el AST. Se descarta: el parser se construye con estructura de
  CommonMark desde el principio.
- **HTML con `innerHTML` y un sanitizador.** Menos código de render, pero mete una
  superficie de XSS y complica SSR. Se descarta.
- **Motores de edición empaquetados.** CodeMirror o Monaco atan la arquitectura y
  el presupuesto. Se descartan.

## Consecuencias

- Hay más trabajo inicial en `CodeSurface`, en el shell y en el parser L1.
- Los bundles no cargan gramáticas, parsers ni motores que la app no pida.
- El agregado sigue siendo seguro de importar sin dependencias opcionales.
- La documentación debe mantener la matriz de conformidad y marcar cada feature
  como L1, L2 o L3.
- L2 es un esfuerzo largo; el contrato de parser permite añadir un adapter si
  hiciera falta llegar antes a la conformidad, sin cambiar `lm-markdown`.
- `lm-image-editor` podrá reutilizar `EditorShell` sin reabrir la API de
  `lm-code-editor`.
