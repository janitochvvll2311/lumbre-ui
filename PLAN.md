# Plan — Lumbre UI

> Estado: **planificación**. No hay código todavía.
> Repositorio privado, rama principal `main`.

## 1. Decisiones cerradas

| Decisión | Valor |
|---|---|
| Nombre del proyecto | Lumbre |
| Paquetes npm | `@lumbre-ui/*` |
| Etiquetas de componentes | `<lm-*>`, por ejemplo `<lm-button>` |
| Prefijo de tokens CSS | `--lm-*` |
| Clase base | `LumbreElement` |
| Estrategia de arranque | Implementación propia; Shoelace como inspiración conceptual, sin código portado |
| Alcance de la primera versión | 8–10 componentes públicos esenciales |
| Integraciones previstas | Tema claro/oscuro, SSR, i18n, wrappers React/Vue |
| Contexto de uso | Librería independiente y base de apps propias |
| Idioma | Inglés público (código, API, tests, commits, docs); español interno (plan, ADRs, notas) |
| Posicionamiento | Styled y themeable, densidad cómoda, `sm/md/lg`; sin capa headless en v1 |
| Compatibilidad | Baseline 2024, últimas 2 versiones, iOS 17.5+, Lit `^3` |
| API pública | Contrato explícito; lo no documentado es privado |
| i18n | `@lit/localize` runtime, `en` + `es` |
| Iconos | Lucide temporal tras API propia; set propio antes de `1.0` |
| Versionado | Lockstep, trunk-based, canales `latest`/`next` |
| Calidad | axe 0; cobertura y tamaño con ratchet |
| Licencia | Por decidir antes del primer release público (supuesto de trabajo: MIT + DCO) |

## 2. Objetivo

Construir un conjunto propio, mantenible y accesible de Web Components basados en Lit, con una API coherente, theming por tokens y distribución ESM tree-shakeable. El proyecto nace porque Shoelace está archivado y Web Awesome reserva parte de su catálogo para la versión premium.

### Objetivos

- Componentes con API uniforme, documentada y tipada.
- Accesibilidad como requisito, no como extra.
- Theming completo mediante CSS custom properties.
- Compatibilidad SSR desde el primer componente.
- Publicación en npm con entry por componente y CDN.

### No objetivos (por ahora)

- Paridad inmediata con las ~60 piezas de Shoelace.
- Soporte de navegadores antiguos o Internet Explorer.
- Editor visual o generador de temas en la primera versión.
- Framework propio: los wrappers se generan, no se escriben a mano.

## 3. Estrategia: implementación propia

1. **Core propio y pequeño**: clase base, utilidades, controllers y convenciones modernas. Nada de heredar el build ni la estructura de Shoelace.
2. **Shoelace como inspiración, no como fuente**: se estudian sus patrones de API, su enfoque de accesibilidad, la organización de componentes y la experiencia de documentación. Las ideas se reinterpretan; el código se escribe desde cero.
3. **Sin código de terceros en los componentes**: no se copia ni se adapta implementación de Shoelace. `THIRD_PARTY_NOTICES.md` se reserva para dependencias reales (Lit, Lucide, `@floating-ui/dom`, etc.).
4. **Usar la plataforma antes que JavaScript**: `<dialog>` para modales, Popover API para capas flotantes, `ElementInternals` para formularios, `light-dark()` para temas.

Shoelace y Web Awesome se usan como referencia conceptual y de UX, nunca como dependencia ni como origen de código. La independencia es total.

## 4. Stack

- **Lit 3** + **TypeScript** en modo estricto.
- **pnpm** como gestor de workspace.
- **Vite** en library mode, con múltiples entries por componente.
- **Vitest** en modo browser con **Playwright** (Chromium, Firefox, WebKit).
- **axe-core** para accesibilidad; Playwright para regresión visual.
- **@lit/localize** en modo runtime para i18n, con `en` como fuente y `es` como objetivo.
- **@floating-ui/dom** solo como fallback de posicionamiento.
- **Lucide** (ISC) como set temporal de iconos hasta el set propio.
- **size-limit** para presupuestos por entry.
- **ESLint** + `eslint-plugin-lit-a11y` + **Prettier**.
- **Custom Elements Manifest** (`@custom-elements-manifest/analyzer`) como fuente de verdad para docs y wrappers.
- **Changesets** para versionado y releases.
- **GitHub Actions** para CI.
- **Astro Starlight** para el sitio de documentación.

## 5. Estructura del repositorio

```
lumbre-ui/
├─ packages/
│  ├─ tokens/        @lumbre-ui/tokens      DTCG → CSS vars + TS
│  ├─ core/          @lumbre-ui/core        LumbreElement, controllers, utils
│  ├─ components/    @lumbre-ui/components  componentes publicados
│  ├─ icons/         @lumbre-ui/icons       SVG → plantillas Lit
│  └─ react/         @lumbre-ui/react       wrappers React (fase 5)
├─ apps/
│  ├─ docs/          documentación pública (no se publica en npm)
│  └─ playground/    desarrollo visual y pruebas manuales
├─ docs/
│  ├─ api-guidelines.md
│  ├─ accessibility.md
│  ├─ theming.md
│  ├─ ssr.md
│  ├─ i18n.md
│  ├─ browser-support.md
│  ├─ versioning.md
│  └─ adr/
│     ├─ README.md
│     └─ 0001-implementacion-propia.md
├─ .changeset/
├─ .github/workflows/
├─ CONTRIBUTING.md
├─ THIRD_PARTY_NOTICES.md
└─ package.json
```

Cada componente vive en su propia carpeta dentro de `packages/components` y expone su propio entry en el `exports` map:

```
packages/components/src/button/
├─ button.ts
├─ button.styles.ts
├─ button.test.ts
├─ button.stories.ts
└─ index.ts
```

## 6. Arquitectura

### 6.1 Tokens

- Formato **DTCG** (JSON) como fuente.
- Pipeline propio (script de build o Style Dictionary) que genera:
  - `tokens.css` con custom properties.
  - `tokens.ts` con tipos y valores para consumidores JS.
- Dos capas:
  - **Primitiva**: escalas de color, espacio, tipografía, radios, sombras, duración.
  - **Semántica**: `--lm-color-surface`, `--lm-color-text-muted`, `--lm-space-3`, etc.
- Los componentes solo consumen tokens semánticos. Prohibido hardcodear colores.
- Tema oscuro con `light-dark()` y override por marca mediante un contenedor con clase o atributo.

### 6.2 Core

- `LumbreElement extends LitElement`:
  - `createRenderRoot` con shadow DOM abierto.
  - Helpers para emitir eventos tipados y para registrar el elemento una sola vez.
  - Convención de `static styles` y `adoptedStyleSheets`.
- Controllers reutilizables:
  - `FormControlController` (asociación, validación, reset, restauración).
  - `OverlayController` (apertura, cierre, foco, Escape, click fuera).
  - Utilidades de slots, partes y ARIA.
- Reglas SSR: nada de `window`/`document` en constructores; guardas con `isServer`.

### 6.3 Componentes

- Un componente = una carpeta con implementación, estilos, tests, historia y entry.
- API pública documentada en el CEM.
- Estilos encapsulados en shadow DOM; personalización vía `::part()` y custom properties documentadas.
- Slots con contenido de respaldo cuando tenga sentido.
- Sin dependencias globales ni side effects al importar salvo el registro del elemento.

### 6.4 Formularios

- `static formAssociated = true` y `ElementInternals`.
- Validación con `setValidity`, mensajes accesibles y `:state(invalid)`.
- Ciclo completo: `formResetCallback`, `formStateRestoreCallback`, `formDisabledCallback`.
- Sin inputs ocultos ni hacks de `name`.
- Componentes de apoyo compartidos: `lm-field`, `lm-label`, `lm-help-text`.

### 6.5 Overlays

- `<dialog>` nativo para modales (`lm-dialog`, `lm-drawer`).
- Popover API para tooltips, dropdowns y menús.
- Posicionamiento con CSS anchor positioning cuando esté disponible; fallback a `@floating-ui/dom`.
- Gestión de foco, scroll lock, Escape y restauración de foco centralizada en `OverlayController`.

### 6.6 SSR

- Componentes seguros en servidor desde el primer día.
- Soporte de declarative shadow DOM y `@lit-labs/ssr`.
- Tests de SSR en CI para evitar regresiones.
- Hidratación con `@lit-labs/ssr-client` cuando se habilite el paquete correspondiente.

### 6.7 i18n

- Reglas y formatos con `Intl.*`.
- Registro de cadenas por locale, con inglés y español como base.
- Sin cadenas visibles hardcodeadas en los componentes.
- Override por instancia y por aplicación.

### 6.8 Theming

- Tema claro/oscuro automático con `light-dark()` y opción de forzar.
- Tokens semánticos como único punto de personalización.
- Variables documentadas por componente.
- Sin dependencia de un preprocesador.

### 6.9 Accesibilidad

- Cada componente documenta teclado, roles, estados y gestión de foco.
- `eslint-plugin-lit-a11y` en lint y axe en tests de browser.
- Cero violaciones de axe como criterio de merge.
- Focus visible propio y respeto a `prefers-reduced-motion`.

## 7. Fundamentos previos a los componentes

Antes del primer componente tienen que existir tres capas: **contratos** (decisiones escritas), **infraestructura** (repo, calidad, distribución) y **primitivas** (tokens, runtime y UI de apoyo). Un componente escrito sin ellas fija patrones que después se copian a todos los demás.

### 7.1 Contratos

Se documentan antes de escribir código y viven en `docs/`:

| Documento | Qué fija |
|---|---|
| `docs/api-guidelines.md` | Atributos, propiedades, eventos, slots, `::part` y uso de `reflect` |
| `docs/browser-support.md` | Baseline widely available; últimas dos versiones de Chrome, Edge, Firefox y Safari; sin IE |
| `docs/accessibility.md` | WCAG 2.2 AA, teclado, foco visible y `prefers-reduced-motion` |
| `docs/theming.md` | Solo tokens semánticos; estructura personalizable vía `::part` |
| `docs/ssr.md` | Componentes isomorfos; prohibido `window`/`document` en constructores |
| `docs/i18n.md` | Ninguna cadena visible hardcodeada |
| `docs/versioning.md` | SemVer, `0.x` hasta congelar la API y política de deprecación |

Además: `THIRD_PARTY_NOTICES.md` para dependencias reales (Lit, Lucide, `@floating-ui/dom`...) y la licencia del proyecto, que se decide antes del primer release público. No hay avisos de Shoelace porque no se porta su código.

### 7.2 Fundamento visual

- **Tokens DTCG** en dos capas: primitiva (escalas) → semántica (`--lm-color-surface`, `--lm-space-3`).
- **Reset/base**: `box-sizing`, tipografía base, defaults de `:host`, `:focus-visible` y reduced motion.
- **Escalas**: espacio con base de 4 px, tipografía, radios, elevación, duración y easing.
- **Temas**: claro/oscuro con `light-dark()` y override por marca.
- **Estados**: hover, active, disabled, invalid, selected y loading.
- **Iconografía**: set base y pipeline SVG → plantilla Lit.
- **Contraste**: pares de color aprobados; nada de decisiones ad hoc por componente.

### 7.3 Runtime core

- `LumbreElement`: raíz de todos los componentes.
- `defineElement()`: registro seguro e idempotente.
- `emit()`: eventos tipados con `bubbles` y `composed` por convención.
- **Controllers**:
  - `FormControlController`: asociación, validación, reset y restauración.
  - `OverlayController`: apertura, foco, Escape, click fuera y scroll lock.
  - `RovingTabindexController`: tabs, menu y radio-group.
  - Utilidades de slots y ARIA.
- **Utilidades**: generador de IDs, guardas SSR, detección de `prefers-reduced-motion`, estilos compartidos de `visually-hidden` y focus ring, y registro de cadenas i18n.

### 7.4 Infraestructura de calidad

- Vitest en modo browser + Playwright en Chromium, Firefox y WebKit.
- axe-core y pruebas de teclado.
- Regresión visual con capturas.
- Smoke tests de SSR.
- Presupuesto de tamaño por entry con `size-limit`.
- Utilidades de test y fixtures compartidos.
- CI con lint, typecheck, test, build y `npm pack`; `main` protegida.
- Changesets, tags y provenance de npm.

### 7.5 Docs y DX

- Custom Elements Manifest generado en cada build.
- Playground o Storybook desde el primer componente.
- Esqueleto del sitio de docs con tablas de API automáticas.
- Ejemplos vivos y guía de contribución.
- Publicación de un `0.0.0` de reserva en `@lumbre-ui`.

### 7.6 Componentes fundacionales

| Primitiva | Por qué es fundacional | La usan |
|---|---|---|
| `lm-icon` | Casi todo componente necesita iconos | button, input, select, toast, dialog |
| `lm-spinner` | Estado de carga consistente | button, select, toast |
| Utilidad `visually-hidden` (CSS, no elemento) | Etiquetas accesibles sin texto visible | field, checkbox, switch |
| `lm-field` + `lm-label` + `lm-help-text` | Base común de los controles de formulario | input, textarea, select, checkbox, radio, switch, slider |
| `lm-overlay-surface` (interno) | Superficie, foco y posicionamiento compartidos | tooltip, dropdown, select, dialog, drawer |
| `lm-button` | Primer componente **público**, no fundacional | — |

### 7.7 Orden de construcción

```
Contratos
   ↓
Repo + CI + Changesets
   ↓
Tokens + reset
   ↓
LumbreElement + define + emit + guardas SSR
   ↓
Test harness + CEM + docs shell
   ↓
lm-icon + lm-spinner
   ↓
lm-button (vertical slice completo)
   ↓
lm-field/label/help-text → controles de formulario
   ↓
OverlayController → tooltip/dialog/dropdown/select
```

### 7.8 Qué puede esperar

- `OverlayController` completo: hasta la Fase 2.
- Catálogos i18n: basta el registro y los textos del botón en Fase 0.
- Wrappers React/Vue: Fase 5.
- Regresión visual en los tres motores: empezar con Chromium.
- Hidratación SSR: basta un smoke test al principio.
- Set completo de iconos: solo los que use cada componente.

### 7.9 Regla

**Ningún componente define su propio color, espaciado, foco, evento ni cadena de texto.** Si lo necesita, se añade al fundamento y se documenta una vez.

## 8. Convenciones de API

- Atributos en kebab-case; propiedades en camelCase.
- Booleanos como atributos presenciales.
- `reflect: true` solo cuando sea necesario para CSS o para el DOM.
- Eventos con prefijo `lm-` (`lm-change`, `lm-input`), `bubbles: true`, `composed: true` y `detail` tipado.
- Nombres de slots y partes en kebab-case y documentados.
- Sin API de configuración global mutable; el theming va por tokens.
- SemVer estricto. Mientras la API no sea estable, versiones `0.x`.
- **Contrato público:** atributos, propiedades, eventos, slots, `::part`, CSS custom properties, custom states y tipos exportados. Lo no documentado es privado.
- **Ejes:** `variant` (`solid`, `outline`, `ghost`, `plain`), `tone` (`neutral`, `primary`, `success`, `warning`, `danger`) y `size` (`sm`, `md`, `lg`). Sin `appearance`.
- **Composición:** props para estado, slots para contenido. `label` y `help-text` admiten ambos; si coexisten, gana el slot. No se infiere estado del contenido sloteado.
- **Estado:** no controlado con eventos. El componente posee el estado, lo refleja en la propiedad y emite `lm-*`; el consumidor puede sobrescribir. Sin flag `controlled`.
- **CSS:** capas `lm.reset`, `lm.tokens`, `lm.base`, `lm.components` y `lm.utilities`; reset en `:where()`.

## 9. Distribución y DX

- Publicación ESM sin bundling, con entry por componente.
- `exports` map explícito y `sideEffects: false` salvo módulos de registro.
- Compatible con `<script type="module">`, import maps y CDNs.
- Custom Elements Manifest para:
  - Tablas de API en la documentación.
  - Autocompletado y tipos en editores.
  - Generación de wrappers React/Vue.
- Wrappers React con `@lit/react` y codegen desde el CEM.
- **Versionado lockstep**: todos los `@lumbre-ui/*` comparten versión.
- **Canales**: `latest` para estable y `next` para pre-releases; releases bajo demanda con Changesets.
- **Deprecación**: aviso durante al menos un minor y 90 días antes de eliminar.
- Publicación con trusted publishing (OIDC), tags y provenance de npm.

## 10. Testing y CI

- **Unitarios**: lógica pura y controllers con Vitest.
- **Browser**: renderizado, eventos, formularios, foco y overlays en los tres motores.
- **Cobertura**: 90 % líneas / 85 % ramas en core y lógica pura; 80 % en componentes y 100 % en rutas críticas (foco, validación, teclado).
- **Accesibilidad**: axe con 0 violaciones en todos los estados y pruebas de teclado.
- **Visual**: capturas con Playwright y `maxDiffPixelRatio: 0.01`.
- **SSR**: render en servidor sin errores y markup estable.
- **Tamaño**: medir la base en Fase 0, congelar el presupuesto y aplicar ratchet; una regresión superior al 5 % bloquea.
- **Consola**: 0 warnings en tests.
- **CI**: lint, typecheck, test, build y `npm pack` en cada PR; publicación manual desde `main`.

## 11. Roadmap

### Fase 0 — Fundamentos y vertical slice

**0.1 Contratos**

- [ ] `docs/api-guidelines.md`, `accessibility.md`, `theming.md`, `ssr.md`, `i18n.md`, `browser-support.md` y `versioning.md`.
- [ ] `docs/adr/README.md` y `docs/adr/0001-implementacion-propia.md`.
- [ ] `THIRD_PARTY_NOTICES.md` para dependencias; la licencia del proyecto se decide antes de publicar.
- [ ] `CONTRIBUTING.md` con flujo de PR, convención de commits y criterios de merge.

**0.2 Repositorio e infraestructura**

- [ ] Monorepo pnpm con `packages/{tokens,core,components,icons,react}` y `apps/{docs,playground}`.
- [ ] TypeScript estricto con `tsconfig.base.json`.
- [ ] Vite library mode, entry por componente y `exports` map.
- [ ] ESLint + `eslint-plugin-lit-a11y` + Prettier.
- [ ] CI con lint, typecheck, test, build y `npm pack`; `main` protegida.
- [ ] Changesets y publish en `dry-run`.

**0.3 Tokens y base visual**

- [ ] Fuente DTCG y build a `tokens.css` + `tokens.ts`.
- [ ] Capa primitiva y semántica con `--lm-*` documentadas.
- [ ] Reset/base: `box-sizing`, tipografía, defaults de `:host`, `:focus-visible` y reduced motion.
- [ ] Escalas de espacio, tipografía, radios, elevación y movimiento.
- [ ] Tema claro/oscuro con `light-dark()`.
- [ ] Integración de Lucide (ISC) detrás de `lm-icon` y pipeline SVG → Lit para el set propio.

**0.4 Runtime core**

- [ ] `LumbreElement` con raíz shadow, estilos compartidos y guardas SSR.
- [ ] `defineElement()` idempotente y `emit()` tipado.
- [ ] `FormControlController` y esqueleto de `OverlayController`.
- [ ] Utilidades: IDs, `prefers-reduced-motion`, `visually-hidden` y configuración de `@lit/localize`.

**0.5 Calidad**

- [ ] Vitest browser + Playwright en Chromium, Firefox y WebKit.
- [ ] axe y tests de teclado; cero violaciones como criterio.
- [ ] Smoke test de SSR.
- [ ] `size-limit` por entry.
- [ ] Utilidades de test y fixtures.

**0.6 Docs y DX**

- [ ] Custom Elements Manifest generado en cada build.
- [ ] Playground con historias.
- [ ] Esqueleto de docs con tablas de API automáticas.
- [ ] Publicación de un `0.0.0` de reserva en `@lumbre-ui`.

**0.7 Primitivas y vertical slice**

- [ ] `lm-icon` y `lm-spinner`.
- [ ] `<lm-button>`: variantes, tamaños, `loading`, `disabled`, slots de icono y `::part`.
- [ ] Tests, axe, historia y documentación del botón.

**Criterio de salida:** `pnpm install && pnpm build && pnpm test` en verde en local y CI; `<lm-button>` usable por CDN; cero violaciones de axe; manifiesto y docs generados.

### Fase 1 — Formularios

`lm-field`, `lm-label`, `lm-help-text`, `lm-input`, `lm-textarea`, `lm-checkbox`, `lm-radio-group`, `lm-switch`, `lm-select`, `lm-slider`.

Incluye validación, estados de error, asociación de formulario y soporte de teclado.

### Fase 2 — Overlays

`lm-popover`, `lm-tooltip`, `lm-dropdown`, `lm-dialog`, `lm-drawer`, `lm-toast`.

Incluye `OverlayController`, foco atrapado, scroll lock, Escape y posicionamiento con fallback.

### Fase 3 — Navegación y layout

`lm-tabs`, `lm-accordion`, `lm-menu`, `lm-breadcrumb`, `lm-pagination`, `lm-card`, `lm-badge`, `lm-divider`.

### Fase 4 — Componentes complejos

`lm-combobox`, `lm-date-picker`, `lm-table`, `lm-tree`.

Solo si las apps propias lo necesitan; son los de mayor coste de accesibilidad y mantenimiento.

### Fase 5 — Ecosistema y v1.0

- Wrappers React/Vue generados.
- SSR completo e hidratación.
- Catálogos de locale completos y traducciones adicionales.
- Documentación pública.
- Congelación de API y release `1.0.0`.

## 12. MVP: 8–10 componentes públicos

1. `lm-button`
2. `lm-input`
3. `lm-checkbox`
4. `lm-switch`
5. `lm-select`
6. `lm-dialog`
7. `lm-tooltip`
8. `lm-tabs`
9. `lm-card`
10. `lm-toast`

`lm-icon`, `lm-spinner`, `lm-field`, `lm-label`, `lm-help-text` y `lm-overlay-surface` son primitivas de apoyo y no cuentan en el total.

## 13. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Overlays y posicionamiento | Usar plataforma (`<dialog>`, Popover API) y aislar el fallback en un controller |
| Combobox y date-picker son caros | Posponerlos a Fase 4 y validar necesidad real |
| Cross-browser (Safari/Firefox) | Matriz Playwright desde Fase 0 |
| Mantenimiento a largo plazo | Catálogo acotado; inspiración en patrones probados con implementación propia |
| Regresiones visuales | Tests de captura y revisión en PR |
| API prematura | Mantener `0.x`, documentar deprecaciones y congelar en `1.0` |
| Confusión de marca con `lumbre` sin scope | Publicar siempre bajo `@lumbre-ui/*` y registrar la org pronto |

## 14. Próximos pasos

1. Definir la licencia antes del primer release público (supuesto de trabajo: MIT + DCO).
2. Crear la organización `lumbre-ui` en npm y publicar un `0.0.0` de reserva.
3. Ejecutar la Fase 0 en orden: contratos → repo/CI → tokens → core → calidad → primitivas → botón.
4. Abrir el primer PR con el vertical slice de `<lm-button>`.

## 15. Decisiones de diseño y proceso

> Cerradas el 2026-12-03. El historial cronológico está en la sección 16.

### 15.1 Producto y alcance

| Decisión | Detalle |
|---|---|
| Idioma | Inglés público (código, API, tests, commits, docs); español interno (plan, ADRs, notas). Los textos de interfaz van por i18n. |
| Posicionamiento | Styled y themeable, no headless. Densidad cómoda por defecto, `size` `sm/md/lg` y estética neutra rebrandeable. |
| Fuente de tokens | Código primero: JSON DTCG en `packages/tokens`; build a CSS, TS y docs. Figma, si existe, consume los tokens. |
| Dirección visual | Neutra y de producto; la paleta y la tipografía concretas se definen en Fase 0. |
| App piloto | Anthracite Panel al terminar la Fase 1: pantalla real, 6+ componentes y sin CSS de parche. |
| Éxito del MVP | 10 componentes en `beta`, piloto sin parches, axe 0, teclado 100 %, docs 100 % en el CEM, presupuesto y dos apps antes de `1.0`. |

### 15.2 Contrato público y compatibilidad

| Decisión | Detalle |
|---|---|
| API pública | Atributos, propiedades, eventos, slots, `::part`, CSS vars, custom states y tipos exportados. Lo no documentado es privado; el CEM marca lo público y `@internal` lo demás. |
| Taxonomía | `variant` (`solid`, `outline`, `ghost`, `plain`), `tone` (`neutral`, `primary`, `success`, `warning`, `danger`) y `size` (`sm`, `md`, `lg`). Sin `appearance`. Nombres alineados con HTML, eventos `lm-{acción}`, slots y partes en kebab-case, tokens `--lm-{categoría}-{rol}-{estado}`. |
| Compatibilidad | Baseline 2024, últimas dos versiones, iOS 17.5+, Node 20/22, pnpm 9+, TypeScript 5.x, ES2022 y Lit `^3`. SSR validado primero en Astro y Next.js. |
| Features de plataforma | Sin polyfill: `ElementInternals`, Popover, `<dialog>`, `light-dark()`, `:state()` y `adoptedStyleSheets`. Anchor positioning con fallback a floating-ui. Polyfills solo como excepción documentada. |
| RTL y contraste | Propiedades lógicas, espejado de iconos direccionales, `forced-colors`, `prefers-contrast` y reduced motion desde la v1, con tests. |
| Versionado | Lockstep, SemVer y `0.x` con roturas documentadas en minor. Canales `latest`/`next`, trunk-based y tags `vX.Y.Z`. Deprecación de al menos un minor y 90 días. Docs versionadas desde `1.0`. |

### 15.3 Arquitectura

| Decisión | Detalle |
|---|---|
| Composición | Props para estado y configuración; slots para contenido. Doble API solo en `label` y `help-text` (gana el slot). No se infiere estado del contenido sloteado. |
| Compuestos | El padre orquesta hijos directos (`slotchange`/`MutationObserver`), asigna roles, `aria-*` y roving tabindex. El hijo expone `selected`, `disabled` y `value`. `@lit/context` solo como optimización interna. |
| Estado | No controlado con eventos: el componente posee el estado, lo refleja en la propiedad y emite `lm-*`; el consumidor puede sobrescribir. Sin flag `controlled`. |
| CSS | Capas `lm.reset`, `lm.tokens`, `lm.base`, `lm.components` y `lm.utilities`; reset en `:where()`; overrides del consumidor en capa posterior. |
| Theming | `light-dark()` con `data-lm-theme` (`light` o `dark`) para forzar. Tres niveles: global, marca y componente. Solo CSS, sin API JS. |
| i18n | `@lit/localize` en runtime con auto-detección de `lang` y helper `configureLumbreLocalization()`. `en` fuente y `es` objetivo, XLIFF en build y tests en ambos idiomas. |
| Iconos | Lucide (ISC) temporal detrás de API propia (`lm-icon`, módulos ESM y `registerIcon`). Set propio antes de `1.0`. SVG inline, `currentColor` y metadato direccional. |

### 15.4 Proceso, calidad y entrega

| Decisión | Detalle |
|---|---|
| Gobernanza | ADRs, RFC de componente en issue, Conventional Commits en inglés, `main` protegida, CODEOWNERS y etiquetas. |
| Ciclo de vida | `experimental → beta → stable → deprecated`; `stable` solo desde `1.0`; promoción mediante checklist y DoD. |
| Definition of Done | CEM, variantes y estados, teclado/ARIA/axe, tests unitarios, browser y SSR, captura visual, RTL, i18n, docs, historia, presupuesto, changeset y cero warnings. |
| Umbrales | Cobertura 90/85 en core y 80/100 en rutas críticas; axe 0; diff visual del 1 %; tamaño medido en Fase 0 con ratchet del 5 %; SSR y consola limpios. |
| Licencia | Aplazada a antes del primer release público. Supuesto de trabajo: MIT + DCO. Al no portar Shoelace no hay licencia heredada. |
| Capacidad | Variable por ahora; sin fecha de MVP y con la calidad como prioridad. Las estimaciones se revisan al cerrar la Fase 0. |

### 15.5 Pendientes

1. **Capacidad y calendario**: definir cuando haya disponibilidad real.
2. **Licencia y política de contribución**: cerrar antes de publicar en npm.
3. **Set de iconos propio**: sustituir Lucide antes de `1.0`.
4. **Dirección visual concreta**: paleta y tipografía como entregable de Fase 0.

## 16. Registro de decisiones

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-03 | Nombre Lumbre, paquetes `@lumbre-ui/*`, etiquetas `<lm-*>` | Disponibilidad en npm y coherencia de prefijo |
| 2026-12-03 | Implementación propia con Shoelace como inspiración | Se busca independencia total del código y del build archivado; se reutilizan ideas, no código |
| 2026-12-03 | MVP de 10 componentes | Entrega realista frente a la paridad completa |
| 2026-12-03 | Repo privado con `main` como rama principal | Trabajo previo a la publicación |
| 2026-12-03 | Fundamentos antes de componentes | Evita que el primer componente fije contratos implícitos y difíciles de cambiar |
| 2026-12-03 | `lm-icon` y `lm-spinner` como primitivas de Fase 0 | El botón los necesita y marcan el patrón de componentes simples |
| 2026-12-03 | Cierre de las 22 decisiones de diseño y proceso | Se documentan en la sección 15 para que la Fase 0 no las improvise |
