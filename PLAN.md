# Plan — Lumbre UI

> Estado: **`0.1.1` publicado con OIDC y provenance; repositorio público; Fases 1–3.5 completadas, Fase 4 en curso y Fase 5 parcialmente iniciada**. `lm-table`, `lm-tree`, `lm-calendar`, `lm-date-picker`, `lm-date-range-picker`, `lm-time-list`, `lm-time-picker`, `lm-timezone-list`, `lm-timezone-picker`, `lm-color-swatch`, `lm-color-picker`, `lm-dropzone`, `lm-file-picker`, `lm-file-icon`, `lm-file-preview`, `lm-flag`, `lm-format-phone` y `lm-phone-input` ya están implementados; queda la validación con apps piloto. `lm-combobox` se descartó: se compone con `lm-select` para listas cortas o con `lm-input` + `lm-popover` + `lm-list` para búsqueda inline. Se unificó `lm-list-item` en `lm-option`, `lm-accordion-item` en `lm-details` y se automatizó `lm-breadcrumb`. Router y wrappers React y Vue están hechos. `main` está protegida; CI, Dependabot, secret scanning y CodeQL están activos. Deuda de Fase 0 cerrada.
> Rama principal `main`.

## 1. Decisiones cerradas

| Decisión                      | Valor                                                                                   |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| Nombre del proyecto           | Lumbre                                                                                  |
| Paquetes npm                  | `@lumbre-ui/*`                                                                          |
| Etiquetas de componentes      | `<lm-*>`, por ejemplo `<lm-button>`                                                     |
| Prefijo de tokens CSS         | `--lm-*`                                                                                |
| Clase base                    | `LumbreElement`                                                                         |
| Estrategia de arranque        | Implementación propia; Shoelace como inspiración conceptual, sin código portado         |
| Alcance de la primera versión | 8–10 componentes públicos esenciales                                                    |
| Integraciones previstas       | Tema claro/oscuro, SSR, i18n, wrappers React/Vue                                        |
| Contexto de uso               | Librería independiente y base de apps propias                                           |
| Idioma                        | Inglés público (código, API, tests, commits, docs); español interno (plan, ADRs, notas) |
| Posicionamiento               | Styled y themeable, densidad cómoda, `sm/md/lg`; sin capa headless en v1                |
| Compatibilidad                | Baseline 2024, últimas 2 versiones, iOS 17.5+, Lit `^3`                                 |
| API pública                   | Contrato explícito; lo no documentado es privado                                        |
| i18n                          | `@lit/localize` runtime, `en` + `es`                                                    |
| Iconos                        | Set propio original (24px, trazo 1.5) tras API estable                                  |
| Versionado                    | Lockstep, trunk-based, canales `latest`/`next`                                          |
| Toolchain                     | Bun 1.4+, `bun.lock`, `bun run` y `bun publish`                                         |
| Calidad                       | axe 0; cobertura y tamaño con ratchet                                                   |
| Dirección visual              | Neutra técnica, system UI, radio 10, densidad 40 y paleta en `docs/visual-direction.md` |
| Responsive                    | `data-viewport` heredado, container queries y `ViewportController`                      |
| Overlays adaptativos          | `presentation` con `auto`, `popover` o `sheet`; sheet en mobile                         |
| Diálogo                       | `layout` con `dialog`, `task` o `fullscreen`                                            |
| Bottom sheets                 | Una sola primitiva: `lm-drawer placement="bottom"`, altura automática hasta 85dvh       |
| Router                        | Propio (`@lumbre-ui/router`), `URLPattern` nativo + polyfill condicional (ADR 0005)     |
| Licencia                      | MIT                                                                                     |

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
3. **Sin código de terceros en los componentes**: no se copia ni se adapta implementación de Shoelace. `THIRD_PARTY_NOTICES.md` se reserva para dependencias reales (Lit, `flag-icons`, `libphonenumber-js`, etc.).
4. **Usar la plataforma antes que JavaScript**: `<dialog>` para modales, Popover API para capas flotantes, `ElementInternals` para formularios, `light-dark()` para temas.

Shoelace y Web Awesome se usan como referencia conceptual y de UX, nunca como dependencia ni como origen de código. La independencia es total.

## 4. Stack

- **Lit 3** + **TypeScript** en modo estricto.
- **Bun** como gestor de workspaces, scripts y runtime de herramientas; lockfile `bun.lock`.
- **Vite** en library mode, con múltiples entries por componente.
- **Vitest** en modo browser con **Playwright** (Chromium, Firefox, WebKit).
- **axe-core** para accesibilidad; Playwright para regresión visual.
- **@lit/localize** en modo runtime para i18n, con `en` como fuente y `es` como objetivo.
- **Posicionamiento propio** viewport-aware en `FloatingController`, sin dependencia externa de posicionamiento.
- **Set de iconos propio** en SVG, generado a plantillas Lit y expuesto tras `lm-icon`.
- **size-limit** para presupuestos por entry.
- **ESLint** + `eslint-plugin-lit-a11y` + **Prettier**.
- **Custom Elements Manifest** (`@custom-elements-manifest/analyzer`) como fuente de verdad para docs y wrappers.
- **Changesets** para versionado y releases.
- **GitHub Actions** para CI.
- **Vite** para el sitio unificado de documentación y playground.

## 5. Estructura del repositorio

```
lumbre-ui/
├─ packages/
│  ├─ tokens/        @lumbre-ui/tokens      DTCG → CSS vars + TS
│  ├─ core/          @lumbre-ui/core        LumbreElement, controllers, utils
│  ├─ components/    @lumbre-ui/components  componentes publicados
│  ├─ router/        @lumbre-ui/router      Router URLPattern con SSR
│  ├─ react/         @lumbre-ui/react       wrappers React (fase 5)
│  └─ vue/           @lumbre-ui/vue         wrappers Vue (fase 5)
├─ apps/
│  └─ site/          documentación y playground unificados (no se publica en npm)
├─ docs/
│  ├─ README.md
│  ├─ api-guidelines.md
│  ├─ accessibility.md
│  ├─ theming.md
│  ├─ ssr.md
│  ├─ i18n.md
│  ├─ browser-support.md
│  ├─ versioning.md
│  ├─ responsive.md
│  ├─ visual-direction.md
│  └─ adr/
│     ├─ README.md
│     ├─ 0001-implementacion-propia.md
│     ├─ 0002-contrato-de-viewport.md
│     └─ 0003-presentaciones-adaptativas.md
├─ .changeset/
├─ .github/workflows/
├─ CONTRIBUTING.md
├─ SECURITY.md
├─ THIRD_PARTY_NOTICES.md
├─ bun.lock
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
  - `tokens.js` y `tokens.d.ts` con tipos y valores para consumidores JS.
- Dos capas:
  - **Primitiva**: escalas de color, espacio, tipografía, radios, sombras, duración.
  - **Semántica**: `--lm-color-surface`, `--lm-color-text-muted`, `--lm-space-3`, etc.
- Los componentes solo consumen tokens semánticos. Prohibido hardcodear colores.
- Tema oscuro con `light-dark()` y override por marca mediante un contenedor con clase o atributo.
- Capa de modo bajo `[data-viewport]` para densidad, altura de control, gutters y anchos; la tipografía no cambia por viewport.

### 6.2 Core

- `LumbreElement extends LitElement`:
  - `createRenderRoot` con shadow DOM abierto.
  - Helpers para emitir eventos tipados y para registrar el elemento una sola vez.
  - Convención de `static styles` y `adoptedStyleSheets`.
- Controllers reutilizables:
  - `FormControlController` (asociación, validación, reset, restauración).
  - `ViewportController` (modo heredado, cambios y fallback por ancho).
  - `FloatingController` (apertura, cierre, anclaje, posicionamiento, foco, Escape, click fuera y scroll lock).
  - `PresentationController` (popover o sheet, según modo y contenedor).
  - `ListboxController` (teclado, typeahead y ARIA de listas).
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
- La semántica de campo (label, help, error) vive en cada control. La API de extensión compartida será `FormFieldController` + `renderFormField`, con `LumbreFormControl` como base opcional; está en curso en la feature «API de extensión para formularios».

### 6.5 Overlays

- `<dialog>` nativo para modales (`lm-dialog`, `lm-drawer`).
- Popover API para tooltips, selects y menús.
- Posicionamiento viewport-aware propio en `FloatingController`, sin dependencia externa.
- Gestión de foco, scroll lock, Escape y restauración de foco centralizada en `FloatingController`.
- La elección entre popover y sheet se describe en 6.11; `lm-dialog` usa `layout` en lugar de `presentation`. Los bottom sheets son `lm-drawer placement="bottom"` (ADR 0004).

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

### 6.10 Responsive y modos de viewport

**Contrato heredado.** Los modos son `desktop`, `tablet` y `mobile`; `auto` es el selector que pide seguir el ancho. El host publica:

```html
<html data-viewport="desktop|tablet|mobile" data-viewport-mode="auto|desktop|tablet|mobile"></html>
```

- `data-viewport-mode` es la petición; `data-viewport` es el modo efectivo.
- Vale en `<html>` o en cualquier ancestro; el más cercano gana. Así se puede fijar un modo en un subárbol, un panel o un iframe.
- Breakpoints por defecto: `700` y `1100`, exportados como constantes y configurables.
- En iframes hay que copiar ambos atributos al documento del frame; el ancho del iframe no basta.

**Core.** `@lumbre-ui/core` exporta:

- `TABLET_MIN`, `DESKTOP_MIN`, `resolveViewport(mode, width, breakpoints?)`.
- `ViewportController`, que lee el ancestro, observa cambios, resuelve por ancho si no hay atributo y, con `reflect`, copia el modo al host para que el shadow CSS use `:host([data-viewport="mobile"])`.
- No se usa `:host-context`, poco fiable entre motores.

**Tokens por modo.** Solo cambian densidad y medidas, no la tipografía:

```css
[data-viewport='tablet'] {
  --lm-page-gutter: 1.25rem;
  --lm-sidebar-width: 15rem;
}
[data-viewport='mobile'] {
  --lm-control-height-md: 2.75rem;
  --lm-page-gutter: 1rem;
}
```

**Container queries.** Cada componente y el frame de la app declaran `container-type: inline-size`. El ajuste local se hace por ancho de contenedor; el modo decide la estructura.

**Precedencia:**

1. Modo heredado para decisiones estructurales.
2. Contenedor para el ajuste local y el desbordamiento.
3. `@media` solo para preferencias del sistema (`prefers-reduced-motion`, `prefers-contrast`, `color-scheme`).

**Prohibido:** `window.innerWidth` y `@media` para layout interno de componentes. El frame de la app también es un contenedor, así que un panel mobile dentro de un navegador ancho se comporta como mobile.

**Primitivas de layout:** `lm-column`, `lm-row` y `lm-grid` en Fase 1; `lm-sidebar` después. No conocen modos: usan container queries.

**SSR:** `data-viewport` va en el HTML inicial. Si se usa `auto`, un script inline en `<head>` evita el salto de layout; el controller recalcula después de conectar sin cambiar el markup.

### 6.11 Presentaciones adaptativas

**Principio:** contrato único, presentación intercambiable. El componente conserva propiedades, eventos, slots y partes; solo cambia cómo se muestra.

```
lm-select
├─ Núcleo semántico: value, opciones, teclado, ARIA, formulario
├─ Popover → desktop
└─ Sheet   → mobile
```

**API.** Los controles con overlay aceptan `presentation="auto|popover|sheet"`:

- `auto` (por defecto) resuelve así:
  1. `presentation` explícito.
  2. `data-viewport="mobile"` → sheet.
  3. Contenedor menor que `--lm-overlay-sheet-min` (28rem por defecto) → sheet.
  4. Resto → popover.
- El umbral es un token configurable que el controller lee del computed style.
- El ancho se observa con `ResizeObserver` sobre el trigger, nunca con `window.innerWidth`.
- `presentation` es la petición; `data-presentation` en el host es la efectiva.
- `lm-open` incluye `detail.presentation`.

**Alcance:**

| Componente       | Fase | Presentación                               |
| ---------------- | ---- | ------------------------------------------ |
| `lm-select`      | 1    | Popover ↔ sheet                            |
| `lm-menu`        | 3    | Popover ↔ sheet                            |
| `lm-date-picker` | 4    | Popover con calendario ↔ sheet             |
| `lm-tooltip`     | 2    | Sin modal; `trigger="hover\|focus\|click"` |
| `lm-dialog`      | 2    | `layout`, no `presentation`                |
| `lm-tabs`        | 3    | Scroll horizontal, sin dropdown            |
| `lm-table`       | 4    | Tabla ↔ tarjetas, receta responsive        |
| `lm-toast`       | 2    | Fijo con safe-area                         |

**Diálogo.** Usa `layout="dialog|task|fullscreen"`:

- `dialog` (por defecto): decisión o confirmación; centrado y legible en todos los modos. Nunca pasa a pantalla completa.
- `task`: formulario o información compleja; grande en desktop y pantalla completa en mobile (modo mobile o contenedor menor que 40rem).
- `fullscreen`: variante explícita.
- Las acciones se apilan solas en mobile; header y footer quedan fijos y el body scrollea.

**Bottom sheets.** Una sola primitiva pública: `lm-drawer` con `placement="bottom"` (ADR 0004). Crece con su contenido hasta `--lm-drawer-max-block` (85dvh por defecto). `lm-dialog` no acepta `layout="sheet"`; la presentación `sheet` de select y menu sigue siendo interna.

**Contrato común entre presentaciones:**

- Propiedades: `value`, `open`, `disabled`, `required`, `name`.
- Eventos: `lm-change`, `lm-open`, `lm-close`.
- Slots: `label`, `help-text`, `footer`, `empty`.
- Partes: `trigger`, `surface`, `listbox`, `option`, `backdrop`, `header`, `search`, `footer`.
- Formulario: mismo `ElementInternals`, validación y reset.
- `placement` solo aplica a popover; en sheet se ignora y se documenta.

**Implementación:**

- Núcleo compartido: `ListboxController`/`SelectionController`, `FloatingController` y `PresentationController`.
- Dos adaptadores con el mismo listbox interno: popover (`<div popover="auto">`) y sheet (`<dialog>` modal), ambos en top layer.
- El sheet usa foco atrapado, backdrop, `aria-modal`, scroll lock y `prefers-reduced-motion`.
- Mismo evento de cierre y misma restauración de foco al trigger.
- Nested overlays obligatorios: select dentro de diálogo en mobile.

**SSR:** el trigger y el valor se renderizan en servidor; la superficie se monta en cliente. Hay que validar el límite de hidratación en Fase 1; si Lit SSR se queja, se usa una superficie neutra y se cambia el comportamiento, no la etiqueta.

**Superficie neutra:** `lm-overlay-surface` es interno; `presentation` vive en los controles semánticos y no se publica un `lm-popup` genérico.

**Prohibido:** props `mobile`/`isMobile`, duplicar lógica de teclado por presentación y convertir tooltips o tabs en modales.

## 7. Fundamentos previos a los componentes

Antes del primer componente tienen que existir tres capas: **contratos** (decisiones escritas), **infraestructura** (repo, calidad, distribución) y **primitivas** (tokens, runtime y UI de apoyo). Un componente escrito sin ellas fija patrones que después se copian a todos los demás.

### 7.1 Contratos

Se documentan antes de escribir código y viven en `docs/`:

| Documento                 | Qué fija                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| `docs/api-guidelines.md`  | Atributos, propiedades, eventos, slots, `::part` y uso de `reflect`                        |
| `docs/browser-support.md` | Baseline widely available; últimas dos versiones de Chrome, Edge, Firefox y Safari; sin IE |
| `docs/accessibility.md`   | WCAG 2.2 AA, teclado, foco visible y `prefers-reduced-motion`                              |
| `docs/theming.md`         | Solo tokens semánticos; estructura personalizable vía `::part`                             |
| `docs/ssr.md`             | Componentes isomorfos; prohibido `window`/`document` en constructores                      |
| `docs/i18n.md`            | Ninguna cadena visible hardcodeada                                                         |
| `docs/versioning.md`      | SemVer, `0.x` hasta congelar la API y política de deprecación                              |

Además: `THIRD_PARTY_NOTICES.md` para dependencias reales (Lit, `flag-icons`, `libphonenumber-js`...) y la licencia del proyecto. No hay avisos de Shoelace porque no se porta su código.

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
  - `FloatingController`: apertura, anclaje, posicionamiento, foco, Escape, click fuera y scroll lock.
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
- CI con lint, typecheck, test, build y `bun pm pack`; protección de `main` aplazada hasta que el repositorio sea público.
- Changesets, tags y release con `bun pm pack` + `npm publish`; OIDC/provenance desde GitHub Actions.

### 7.5 Docs y DX

- Custom Elements Manifest generado en cada build.
- Playground o Storybook desde el primer componente.
- Esqueleto del sitio de docs con tablas de API automáticas.
- Ejemplos vivos y guía de contribución.
- Publicación de un `0.0.0` de reserva en `@lumbre-ui`.

### 7.6 Componentes fundacionales

| Primitiva                                     | Por qué es fundacional                         | La usan                                                  |
| --------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------- |
| `lm-icon`                                     | Casi todo componente necesita iconos           | button, input, select, toast, dialog                     |
| `lm-spinner`                                  | Estado de carga consistente                    | button, select, toast                                    |
| Utilidad `visually-hidden` (CSS, no elemento) | Etiquetas accesibles sin texto visible         | field, checkbox, switch                                  |
| `FormFieldController` + `renderFormField`     | Base común de los controles de formulario      | input, textarea, select, checkbox, radio, switch, slider |
| `lm-overlay-surface` (interno)                | Superficie, foco y posicionamiento compartidos | tooltip, select, menu, dialog, drawer                    |
| `lm-button`                                   | Primer componente **público**, no fundacional  | —                                                        |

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
FormFieldController/renderFormField → controles de formulario
   ↓
FloatingController → tooltip/dialog/select/menu
```

### 7.8 Qué puede esperar

- `FloatingController` completo: base de la Fase 2.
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
- **Responsive:** el modo se hereda; prohibido `window.innerWidth` y `@media` para layout interno. Container queries para el ajuste local.
- **Presentación:** los controles con overlay aceptan `presentation`; props, eventos, slots y partes no cambian entre presentaciones. `lm-dialog` usa `layout` y `lm-tabs` resuelve con scroll, no con otro componente.

## 9. Distribución y DX

- Publicación ESM sin bundling, con entry por componente.
- `exports` map explícito y `sideEffects: false` salvo módulos de registro.
- Compatible con `<script type="module">`, import maps y CDNs.
- Custom Elements Manifest para:
  - Tablas de API en la documentación.
  - Autocompletado y tipos en editores.
  - Generación de wrappers React/Vue.
- Wrappers React (`@lit/react`) y Vue (`@lit-labs/vue-utils`) con codegen desde el CEM.
- **Versionado lockstep**: todos los `@lumbre-ui/*` comparten versión.
- **Canales**: `latest` para estable y `next` para pre-releases; releases bajo demanda con Changesets.
- **Deprecación**: aviso durante al menos un minor y 90 días antes de eliminar.
- Desarrollo con Bun; release con `bun pm pack` y npm CLI 11.5.1+ en el workflow de publicación para OIDC/provenance. Trusted publishing está configurado para `release.yml`; no se usan tokens de larga duración en CI.

## 10. Testing y CI

- **Unitarios**: lógica pura y controllers con Vitest.
- **Browser**: renderizado, eventos, formularios, foco y overlays en los tres motores.
- **Cobertura**: 90 % líneas / 85 % ramas en core y lógica pura; 80 % en componentes y 100 % en rutas críticas (foco, validación, teclado).
- **Accesibilidad**: axe con 0 violaciones en todos los estados y pruebas de teclado.
- **Visual**: capturas con Playwright y `maxDiffPixelRatio: 0.01`.
- **SSR**: render en servidor sin errores y markup estable.
- **Tamaño**: medir la base en Fase 0, congelar el presupuesto y aplicar ratchet; una regresión superior al 5 % bloquea.
- **Consola**: 0 warnings en tests.
- **Responsive**: cada componente en los tres modos y con contenedor estrecho; sin `window.innerWidth` ni `@media` de layout; RTL incluido.
- **Overlays**: suites separadas para popover y sheet; nested select dentro de diálogo; restauración de foco.
- **CI**: lint, typecheck, test, build y `bun pm pack` en cada PR; publicación manual desde `main`.

## 11. Roadmap

### Fase 0 — Fundamentos y vertical slice

> Vertical slice cerrado. Los pendientes marcados son deuda de calidad/DX y no bloquean las fases de componentes.

**0.1 Contratos**

- [x] `docs/api-guidelines.md`, `accessibility.md`, `theming.md`, `ssr.md`, `i18n.md`, `browser-support.md`, `versioning.md` y `responsive.md`.
- [x] `docs/adr/README.md`, `0001-implementacion-propia.md`, `0002-contrato-de-viewport.md` y `0003-presentaciones-adaptativas.md`.
- [x] `CONTRIBUTING.md` con flujo de PR, convención de commits y criterios de merge.
- [x] `SECURITY.md` con divulgación privada y política de dependencias.
- [x] `THIRD_PARTY_NOTICES.md` para dependencias.
- [x] `LICENSE` MIT en la raíz y en cada paquete.

**0.2 Repositorio e infraestructura**

- [x] Monorepo Bun con `packages/{tokens,core,components}` y `apps/site`; `bun.lock` versionado.
- [x] Añadir `apps/site` con documentación pública y playground en una sola app.
- [ ] Añadir `packages/{icons,react}` en fases posteriores.
- [x] TypeScript estricto con `tsconfig.base.json`.
- [x] Vite library mode, entry por componente y `exports` map.
- [x] ESLint + `eslint-plugin-lit-a11y` + Prettier.
- [x] CI con lint, typecheck, test, build y `bun pm pack`; `oven-sh/setup-bun`.
- [x] Protección de `main` en GitHub — PR obligatorio, CI `ci` en verde, conversaciones resueltas, historial lineal y sin force pushes.
- [x] Repositorio público con secret scanning, push protection, Dependabot, CodeQL y reporte privado de vulnerabilidades.
- [x] Changesets configurado; sin changesets generados hasta `1.0.0`.
- [x] `bun publish --recursive --dry-run` validado con el token de `/tools`.
- [x] Publicación de `0.1.0` en lockstep y tag `v0.1.0`.
- [x] Trusted publishing OIDC para los cinco paquetes y publicación de `0.1.1` con provenance SLSA.
- [x] Workflow `Release` con verificación de versión lockstep, build/test/size, pack y reintento de propagación del registro.

**0.3 Tokens y base visual**

- [x] Fuente DTCG y build a `tokens.css` + `tokens.js` + `tokens.d.ts`.
- [x] Capa primitiva y semántica con `--lm-*` documentadas.
- [x] Reset/base: `box-sizing`, tipografía, `:focus-visible` y reduced motion.
- [x] Escalas de espacio, tipografía, radios, elevación y movimiento.
- [x] Tema claro/oscuro con `light-dark()`.
- [x] Capa de tokens por modo (`[data-viewport]`) para densidad y medidas.
- [x] Especificación visual aplicada (`docs/visual-direction.md`) y tokens base generados.
- [x] Set de iconos propio detrás de `lm-icon` y pipeline SVG → Lit.

**0.4 Runtime core**

- [x] `LumbreElement` con raíz shadow y guardas SSR.
- [x] `defineElement()` idempotente y `emit()` tipado.
- [x] `resolveViewport()` y `ViewportController`.
- [x] `FormControlController`, `FloatingController`, `floatingStyles` y `renderFloatingSurface`.
- [x] `PresentationController` con resolución por modo y contenedor.
- [x] Utilidades: `createId`, `prefersReducedMotion`, `prefersContrast` y `visuallyHiddenStyles`.
- [x] Configuración de `@lit/localize` y catálogos.

**0.5 Calidad**

- [x] Vitest unitario (happy-dom) para core y componentes.
- [x] Vitest browser + Playwright en Chromium.
- [x] Vitest browser en Firefox y WebKit.
- [x] axe y tests de teclado en cada componente entregado.
- [x] Smoke test de SSR.
- [x] `size-limit` por entry.
- [x] Utilidades de test y fixtures compartidos (`@test-utils/*`).
- [x] Helper de viewport (`setViewport`/`resetViewport`) para los tres modos.
- [x] Matriz automática de viewport en tests browser.

**0.6 Docs y DX**

- [x] Custom Elements Manifest generado en cada build.
- [x] Playground con demos de todos los componentes entregados.
- [x] Selector de tema y viewport en playground.
- [x] Documentación por componente con tablas de API.
- [x] Esqueleto del sitio de docs con tablas generadas desde el CEM.
- [x] Crear la org npm `@lumbre-ui` y un token con acceso.
- [x] Publicación de un `0.0.0` de reserva en `@lumbre-ui`.

**0.7 Primitivas y vertical slice**

- [x] `lm-icon` y `lm-spinner`.
- [x] `<lm-button>`: variantes, tonos, tamaños, `loading`, `disabled`, slots de icono y `::part`.
- [x] Tests unitarios y de browser del botón.
- [x] axe y documentación de botón, icono y spinner.
- [x] Historias de los componentes en el playground.

**Criterio de salida:** `bun install && bun run build && bun run test` en verde en local y CI; `<lm-button>` usable por CDN; cero violaciones de axe; manifiesto y docs generados.

### Fase 1 — Formularios

Estado: **completada**.

- [x] `lm-input`, `lm-textarea`, `lm-checkbox`, `lm-switch`, `lm-radio` y `lm-radio-group`.
- [x] `lm-select` con `presentation="auto"` (popover ↔ sheet), teclado y validación.
- [x] `lm-slider` con pasos, rangos, RTL y form participation.
- [x] Primitivas de apoyo: `lm-column`, `lm-row` y `lm-grid` con container queries.
- [x] `lm-page-grid` 12/8/4 para estructura de página con `data-viewport`.
- [x] `lm-option` con contenido rico y `LumbreItemElement`/`ItemCollectionController` para select y menús.
- [x] `lm-field` y `lm-form` como composición de etiqueta, ayuda, error y coordinación de formularios nativos.
- [x] API de extensión para controles propios: `FormFieldController`, `renderFormField` y `LumbreFormControl`.

### Fase 2 — Overlays

Estado: **completada**.

`lm-tooltip`, `lm-dialog`, `lm-drawer`, `lm-toast`, `lm-popover`.

Incluye `FloatingController`, foco atrapado, scroll lock, Escape y posicionamiento con fallback. `lm-dialog` usa `layout="dialog|task|fullscreen"`; `lm-drawer` cubre también el bottom sheet; `lm-tooltip` expone `trigger` para táctil.

Base lista: `FloatingController`, `floatingStyles`, `renderFloatingSurface` y `LumbreOverlayElement` en core; `lm-overlay-surface` interno como superficie neutra; `lm-select` ya compone la superficie flotante sin lógica manual de popover/sheet.

### Fase 3 — Navegación y layout

Estado: **completada**.

`lm-tabs`, `lm-accordion`, `lm-menu`, `lm-breadcrumb`, `lm-pagination`, `lm-card`, `lm-badge`, `lm-divider`.

`lm-tabs` adapta con scroll horizontal, sin convertirse en dropdown; `lm-menu` usa `presentation`.

**Menús multinivel:** la navegación con puntero usa la regla de lazo geométrico entre el cursor y las cuatro esquinas del área del submenú, no un simple `mouseleave`. Si el cursor sale del trigger y no alcanza el submenú en 50 ms, el submenú se cierra; si entra en el lazo, se mantiene abierto aunque cruce otros ítems. Implementado como `SafeTriangleGesture` en core.

### Fase 3.5 — Datos, feedback y composición

Estado: **completada**.

- [x] `lm-list` con selección simple/múltiple, roving focus y eventos puros; `lm-option` es la fila compartida con select.
- [x] `lm-table` simple.
- [x] `lm-tree` y `lm-tree-item` con selección simple/múltiple y carga lazy mediante `has-children` + `lm-expand`.
- [x] `lm-empty-state`.
- [x] `lm-skeleton` generalizado (`count`, `direction`, `radius`, `aspect-ratio`, `last-width`, `animation`, `label`).
- [x] `lm-alert` con tones, slots y cierre.
- [x] `lm-progress` lineal y circular, determinado e indeterminado.
- [x] `lm-popover` genérico sobre `LumbreOverlayElement`.
- [x] `lm-details` nativo y `lm-accordion` como coordinador de disclosures.
- [x] `lm-breadcrumb` con separador de padre, override por item y `auto-current`.

### Fase 4 — Componentes complejos

Estado: **en curso**.

- [x] `lm-table` — tabla simple.
- [x] `lm-tree` / `lm-tree-item` — selección simple/múltiple y lazy con `has-children` + `lm-expand`.
- `lm-combobox` — **descartado**. Para listas cortas se usa `lm-select`; para búsqueda inline se compone `lm-input` + `lm-popover` + `lm-list`/`lm-option` + `lm-empty-state`. No se publica como componente propio.
- [x] `lm-calendar` — mes localizado, navegación, min/max y teclado propio; usable en solitario o como hijo del picker.
- [x] `lm-date-picker` — control de formulario asociativo con `lm-calendar` en popover ↔ sheet.
- [x] `lm-date-range-picker` — periodo con selección de inicio/fin, preview al hover y dos campos de formulario.
- [x] `lm-time-list` — tira vertical de intervalos con paso, min/max y teclado propio.
- [x] `lm-time-picker` — control de formulario asociativo con `lm-time-list` en popover ↔ sheet.
- [x] `lm-timezone-list` — catálogo IANA con typeahead de teclado y offsets por instante.
- [x] `lm-timezone-picker` — control asociativo con `lm-timezone-list` en popover ↔ sheet.
- [x] `lm-color-swatch` — chip de color con transparencia y estado seleccionado.
- [x] `lm-color-picker` — control asociativo con área HSV, alfa opcional, presets, formatos y cuentagotas.
- [x] `lm-dropzone` + `DropzoneWatcher` — área y controlador genéricos para ficheros, enlaces, texto, HTML y payloads propios; directorios opt-in.
- [x] `lm-file-picker` — control asociativo con dropzone opcional, selección nativa, validación por tipo/tamaño/cantidad y lista de rechazados.
- [x] `lm-file-icon` — categorías inspiradas en anthracite-panel (datos, web, shell, binario, carpeta y enlace), iconos diferenciados, extensión con 5 letras antes de elipsis, color separado y tamaño ampliable desde el consumidor.
- [x] `lm-file-preview` — vista previa presentacional con renderers extensibles y fallback a `lm-file-icon`.
- [x] `lm-code` — presentación de código de solo lectura con resolución de lenguaje, modelo de tokens, highlighters opt-in y fallback a texto plano.
- [x] `lm-editor` — host fino de edición (chrome, estados y `lm-save`) sin modelo de valor.
- [x] `lm-code-editor` — edición de texto y código con `value`, selección, dirty y adapters de motor.
- [x] `lm-markdown` — preview con AST neutral y parser propio L1; L2 (CommonMark) y L3 (enriquecimiento) quedan como roadmap.
- [x] `lm-image-editor` — consumidor de `EditorShell` con documento JSON de imagen (`src`, rotación, flips, zoom, recorte normalizado y ajustes), herramientas accesibles, validación de origen seguro y guardado vía `lm-save`. Ver [ADR 0013](./docs/adr/0013-image-editor.md).
- [x] `lm-bitmap-editor` — edición raster real sobre canvas con pincel/goma, efectos de píxel, undo/redo/reset, apertura de archivos y guardado PNG cancelable; `lm-image-preview` aporta transparencias y metadatos al editor SVG. Ver [ADR 0014](./docs/adr/0014-bitmap-editor.md).
- [x] `lm-flag` — bandera offline por ISO 3166-1, forma rectangular o circular, placeholder para códigos desconocidos.
- [x] Confirmación común de pickers — `confirmation="auto"`: sheet confirma, popover no; `always`/`never` fuerzan el flujo.
- [x] `lm-phone-input` — teléfono internacional con selector de país, prefijo, formato y validación.
- [x] `lm-map` — componente agnóstico con capas GeoJSON, marcadores, controles de zoom y atribución; adapter opt-in de MapLibre en `map/maplibre` (peer opcional) y utilidades de geocoding en `map/geocoding` (Nominatim configurable, parseo y `fetch` inyectable). Ver [ADR 0011](./docs/adr/0011-map.md).
- [x] `lm-chart` — gráficos accesibles con ejes, series y leyenda. Un solo elemento con renderers opt-in y registro explícito (`chart/renderers/xy`, `chart/renderers/polar`, `chart/renderers/heatmap` y `chart/renderers/choropleth`); sin renderer registrado mantiene la tabla accesible y explica el estado. Ver [ADR 0008](./docs/adr/0008-graficos-extensibles.md). El renderer `heatmap` es una matriz categórica de series × categorías con escala secuencial por opacidad y leyenda propia. El renderer `choropleth` colorea polígonos proyectados (geográficos o no) con proyección opt-in desde `chart/projections` (`equirectangular`, `mercator`). El tooltip informativo del elemento se alimenta de `hitTest`, funciona con hover y tap táctil, y mantiene la tabla como fuente accesible. Las actualizaciones de `series`/`geo` se animan con interpolación de geometría y respetan `prefers-reduced-motion`.
- [x] `lm-sparkline` — tendencia en miniatura para celdas, métricas y texto inline. Elemento propio, no un `type` de `lm-chart`: sin ejes, rejilla, leyenda, tooltip ni tabla, con un valor o etiqueta alternativo accesible y sin interacción de lectura. Reutiliza `chart-model.ts` y `chart-scale.ts`; renderer compacto opcional (`line`, `bar`, `area`) y estados de vacío/error mínimos. Ver [ADR 0009](./docs/adr/0009-sparkline.md).
- [x] `lm-console` — salida técnica de solo lectura con niveles, `maxLines`, auto-scroll y `role="log"`.
- [x] `lm-prompt` — línea de comando de una sola línea con resaltado e historial (`PromptHistory`, local o de PTY); no evalúa ni imprime.
- [x] `@lumbre-ui/core/repl` — `runRepl()` DOM-free con evaluador inyectado, `AbortSignal`, timeout y normalización de salida; la receta compone prompt + consola.
- [x] `lm-terminal` — host fino de solo salida para sesiones ANSI/PTY con transporte inyectado (`write`/`onData`/`resize`), adapter de texto de respaldo y adapter xterm opt-in en `@lumbre-ui/components/terminal/xterm` con peers opcionales. El prompt pertenece al shell (xterm) o al REPL (`lm-prompt`); el componente no lo compone. `lm-console` y el adapter de texto ruedan dentro de `lm-scrollbar`.
- [x] `lm-keyboard` / `lm-keyboard-key` — teclado interactivo con teclas declarativas, roving focus, `toggle`/`pressed` y navegación por flechas/Home/End.
- [x] `lm-vector-editor` / `lm-svg-editor` — edición vectorial con dos elementos: `lm-svg-editor` para fuente SVG con preview saneada como imagen (sin scripts, `foreignObject`, estilos inline, eventos ni recursos externos) y `lm-vector-editor` para un lienzo JSON de objetos con selección, transformaciones, snapping, historial y panel de objetos accesible. Ver [ADR 0012](./docs/adr/0012-editores-vectoriales.md).
- [x] `lm-media-player` — reproducción de audio y vídeo con `<video>`/`<audio>` nativos como superficie base, controles accesibles propios, pistas de subtítulos y capítulos; streaming HLS/DASH mediante adapters opt-in en subpath, nunca en el agregado, con selección de calidad y recuperación de red; sin DRM en v1. Ver [ADR 0010](./docs/adr/0010-media-player.md).
- [ ] Validar la fase con las apps piloto antes de cerrarla.
- [x] Documentar la receta tabla ↔ tarjetas en [docs/recipes/table-cards.md](./docs/recipes/table-cards.md).
- [x] Documentar la receta REPL (prompt + consola + core) en [docs/recipes/repl.md](./docs/recipes/repl.md).

El alcance de esta iteración es **L1 de Markdown**; L2 y L3 no se implementan ahora. `lm-image-editor` tampoco entra en esta versión. El patrón compartido, el reparto de editores y la matriz de conformidad están en [ADR 0007](./docs/adr/0007-contenido-agnostico.md), [docs/agnostic-content.md](./docs/agnostic-content.md) y [docs/markdown-conformance.md](./docs/markdown-conformance.md).

Solo se implementa lo que las apps propias necesiten; son los componentes de mayor coste de accesibilidad y mantenimiento. Combobox y date-picker son adaptativos.

`lm-window` (ventana flotante con drag, resize y header opcional) se adelantó como primitiva experimental reutilizando el lenguaje de overlays.

### Fase 5 — Ecosistema y v1.0

Estado: **en curso**.

- [x] Router propio `@lumbre-ui/router` con `URLPattern` nativo y polyfill condicional (ADR 0005): SSR, rutas anidadas y resolución síncrona inicial.
- [x] Wrappers React `@lumbre-ui/react` generados desde el CEM.
- [x] Wrappers Vue `@lumbre-ui/vue` generados desde el CEM.
- [x] SSR completo: render determinista de todos los componentes, viewport inicial, hidratación de todos los fixtures y pruebas SSR de los wrappers React y Vue.
- [x] Hidratación SSR con tests de browser: valores de formulario, foco y superficies de overlay.
- [ ] Catálogos de locale completos y traducciones adicionales.
- [x] Documentación pública.
- [x] Set de iconos propio.
- [ ] Congelación de API y release `1.0.0`.

## 12. MVP: 8–10 componentes públicos

1. `lm-button` — hecho.
2. `lm-input` — hecho.
3. `lm-checkbox` — hecho.
4. `lm-switch` — hecho.
5. `lm-select` — hecho.
6. `lm-dialog` — hecho.
7. `lm-tooltip` — hecho.
8. `lm-tabs` — hecho.
9. `lm-card` — hecho.
10. `lm-toast` — hecho.

`lm-icon`, `lm-spinner`, `lm-overlay-surface` y `lm-scrollbar` son primitivas de apoyo y no cuentan en el total. `lm-column`, `lm-row`, `lm-grid`, `lm-page-grid`, `lm-option` y `lm-slider` también son primitivas de apoyo.

Del MVP, `lm-select` es el único que usa `presentation`; `lm-dialog` usa `layout`; `lm-tabs` se adapta con scroll horizontal; `lm-tooltip` cambia el disparador en táctil.

## 13. Riesgos y mitigaciones

| Riesgo                                    | Mitigación                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------------- |
| Overlays y posicionamiento                | Usar plataforma (`<dialog>`, Popover API) y aislar el fallback en un controller |
| Combobox y date-picker son caros          | Posponerlos a Fase 4 y validar necesidad real                                   |
| Cross-browser (Safari/Firefox)            | Matriz Playwright desde Fase 0                                                  |
| Mantenimiento a largo plazo               | Catálogo acotado; inspiración en patrones probados con implementación propia    |
| Regresiones visuales                      | Revisión visual manual en PR; capturas automatizadas pendientes tras 1.0        |
| API prematura                             | Mantener `0.x`, documentar deprecaciones y congelar en `1.0`                    |
| Confusión de marca con `lumbre` sin scope | Publicar siempre bajo `@lumbre-ui/*` y registrar la org pronto                  |
| Doble presentación popover/sheet          | Núcleo semántico compartido y suites de test por presentación                   |
| Hidratación de overlays en SSR            | Trigger y valor en servidor, superficie en cliente; validar el límite en Fase 1 |
| Overlays anidados                         | Test obligatorio de select dentro de diálogo en mobile, con foco y cierre       |
| Conflicto modo/contenedor                 | Precedencia documentada: modo para estructura, contenedor para ajuste local     |

## 14. Próximos pasos

1. Mantener actualizado el estado en `PLAN.md` y `README.md`.
2. Cerrar la Fase 4: validar la fase con las apps piloto. La receta tabla ↔ tarjetas ya está documentada y `lm-combobox` queda descartado.
3. Completar SSR: snapshots estables, viewport inicial y frameworks; la hidratación ya tiene tests de browser.
4. Avanzar la Fase 5: catálogos de locale y congelación de API.
5. Proteger `main` al llegar a la fase de publicación del repositorio y cerrar la política de contribución/DCO.

## 15. Decisiones de diseño y proceso

> Cerradas el 2026-12-03. El historial cronológico está en la sección 16.

### 15.1 Producto y alcance

| Decisión         | Detalle                                                                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Idioma           | Inglés público (código, API, tests, commits, docs); español interno (plan, ADRs, notas). Los textos de interfaz van por i18n.           |
| Posicionamiento  | Styled y themeable, no headless. Densidad cómoda por defecto, `size` `sm/md/lg` y estética neutra rebrandeable.                         |
| Fuente de tokens | Código primero: JSON DTCG en `packages/tokens`; build a CSS, TS y docs. Figma, si existe, consume los tokens.                           |
| Dirección visual | Neutra técnica con acento frío, system UI, radio 10 y densidad cómoda de 40. Paleta, escala y contrastes en `docs/visual-direction.md`. |
| App piloto       | Anthracite Panel al terminar la Fase 1: pantalla real, 6+ componentes y sin CSS de parche.                                              |
| Éxito del MVP    | 10 componentes en `beta`, piloto sin parches, axe 0, teclado 100 %, docs 100 % en el CEM, presupuesto y dos apps antes de `1.0`.        |

### 15.2 Contrato público y compatibilidad

| Decisión               | Detalle                                                                                                                                                                                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API pública            | Atributos, propiedades, eventos, slots, `::part`, CSS vars, custom states y tipos exportados. Lo no documentado es privado; el CEM marca lo público y `@internal` lo demás.                                                                                                               |
| Taxonomía              | `variant` (`solid`, `outline`, `ghost`, `plain`), `tone` (`neutral`, `primary`, `success`, `warning`, `danger`) y `size` (`sm`, `md`, `lg`). Sin `appearance`. Nombres alineados con HTML, eventos `lm-{acción}`, slots y partes en kebab-case, tokens `--lm-{categoría}-{rol}-{estado}`. |
| Compatibilidad         | Baseline 2024, últimas dos versiones, iOS 17.5+, Bun 1.4+, TypeScript 5.x, ES2022 y Lit `^3`. Node 22.14+ solo si se publica con OIDC vía npm CLI. SSR validado primero en Astro y Next.js.                                                                                               |
| Features de plataforma | Sin polyfill: `ElementInternals`, Popover, `<dialog>`, `light-dark()`, `:state()` y `adoptedStyleSheets`. Anchor positioning con fallback a floating-ui. Polyfills solo como excepción documentada.                                                                                       |
| RTL y contraste        | Propiedades lógicas, espejado de iconos direccionales, `forced-colors`, `prefers-contrast` y reduced motion desde la v1, con tests.                                                                                                                                                       |
| Versionado             | Lockstep, SemVer y `0.x` con roturas documentadas en minor. Canales `latest`/`next`, trunk-based y tags `vX.Y.Z`. Deprecación de al menos un minor y 90 días. Docs versionadas desde `1.0`.                                                                                               |

### 15.3 Arquitectura

| Decisión             | Detalle                                                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Composición          | Props para estado y configuración; slots para contenido. Doble API solo en `label` y `help-text` (gana el slot). No se infiere estado del contenido sloteado.                                                             |
| Compuestos           | El padre orquesta hijos directos (`slotchange`/`MutationObserver`), asigna roles, `aria-*` y roving tabindex. El hijo expone `selected`, `disabled` y `value`. `@lit/context` solo como optimización interna.             |
| Estado               | No controlado con eventos: el componente posee el estado, lo refleja en la propiedad y emite `lm-*`; el consumidor puede sobrescribir. Sin flag `controlled`.                                                             |
| CSS                  | Capas `lm.reset`, `lm.tokens`, `lm.base`, `lm.components` y `lm.utilities`; reset en `:where()`; overrides del consumidor en capa posterior.                                                                              |
| Theming              | `light-dark()` con `data-lm-theme` (`light` o `dark`) para forzar. Tres niveles: global, marca y componente. Solo CSS, sin API JS.                                                                                        |
| i18n                 | `@lit/localize` en runtime con auto-detección de `lang` y helper `configureLumbreLocalization()`. `en` fuente y `es` objetivo, XLIFF en build y tests en ambos idiomas.                                                   |
| Iconos               | Set propio original detrás de API estable (`lm-icon`, módulos ESM y `registerIcon`). SVG inline, `currentColor`, trazo 1.5 y metadato direccional.                                                                        |
| Responsive           | `data-viewport` heredado, cortes 700/1100, `ViewportController`, tokens por modo y container queries. Prohibido `window.innerWidth` y `@media` para layout.                                                               |
| Overlays adaptativos | Un componente con `presentation="auto\|popover\|sheet"`. `auto`: mobile o contenedor < 28rem → sheet; resto → popover. Mismo contrato en ambas.                                                                           |
| Diálogo              | `layout="dialog\|task\|fullscreen"`. `dialog` para decisiones (nunca fullscreen); `task` para formularios/complejo (grande en desktop, fullscreen en mobile). Bottom sheets en `lm-drawer placement="bottom"` (ADR 0004). |
| Tabs                 | Scroll horizontal en contenedor estrecho; sin conversión automática a dropdown.                                                                                                                                           |
| Contenido agnóstico  | Datos planos y metadatos, resolvers puros, motores enchufables y fallback seguro. Los motores opcionales viven en subpaths fuera del entry agregado y no se registran solos.                                              |
| Editores             | `lm-editor` es un host fino sin `value`; `lm-code-editor` y el futuro `lm-image-editor` comparten `EditorShell` privado y cada uno posee su modelo de valor.                                                              |
| Markdown             | AST neutral y parser propio L1; HTML crudo escapado y allowlist de enlaces e imágenes. L2 (CommonMark) y L3 (enriquecimiento) son roadmap, no API de runtime.                                                             |

### 15.4 Proceso, calidad y entrega

| Decisión           | Detalle                                                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Gobernanza         | ADRs, RFC de componente en issue, Conventional Commits en inglés, `main` protegida cuando el repositorio sea público, CODEOWNERS y etiquetas.                                                    |
| Ciclo de vida      | `experimental → beta → stable → deprecated`; `stable` solo desde `1.0`; promoción mediante checklist y DoD.                                                                                      |
| Definition of Done | CEM, variantes y estados, teclado/ARIA/axe, tests unitarios, browser y SSR, revisión visual, RTL, i18n, docs, historia, presupuesto y warnings limpios; changeset cuando se active tras `1.0.0`. |
| Umbrales           | Axe 0; presupuestos `size-limit` por entry; tests unit, browser y SSR; revisión visual manual en PR; cobertura y diff visual automatizados pendientes tras `1.0.0`.                              |
| Licencia           | MIT, con `LICENSE` en la raíz y en cada paquete. DCO para contribuciones. Al no portar Shoelace no hay licencia heredada.                                                                        |
| Toolchain          | Bun 1.4+ para workspaces, scripts, tests y empaquetado; npm CLI 11.5.1+ solo en el job de publicación con OIDC/provenance.                                                                       |
| Capacidad          | Variable por ahora; sin fecha de MVP y con la calidad como prioridad. Las estimaciones se revisan al cerrar la Fase 0.                                                                           |

### 15.5 Pendientes

1. **Capacidad y calendario**: definir cuando haya disponibilidad real.
2. **Política de contribución**: confirmar el DCO y la plantilla de PR antes de `0.1.0`.
3. **Iconos direccionales**: validar con apps piloto qué iconos requieren `flip` en RTL.
4. **Detalles de implementación a validar en Fase 1**: umbrales de sheet (28rem) y task (40rem), búsqueda por defecto en el select, disparador táctil del tooltip, hidratación SSR de la superficie y overlays anidados.
5. **Componentes técnicos en cola**: `lm-console`, `lm-prompt`, `lm-terminal` (con adapter xterm) y `lm-keyboard`/`lm-keyboard-key` ya publicados; quedan por decidir `lm-vector-editor`/`lm-svg-editor` y `lm-player`/`lm-media-player` antes de abrir su RFC. `lm-sparkline` queda encolado en Fase 4 como elemento independiente y también requiere RFC.
6. **Ideas de visualización a revisar** (sin RFC abierto):
   - `lm-activity-grid` / `lm-contribution-grid` — calendario de contribuciones tipo GitHub (semanas × días, meses, foco por celda y detalle por día). Sería un elemento propio, no un renderer de `lm-chart`, porque su estructura e interacción son de calendario; reutilizaría escalas y tabla del core.
   - Modo en vivo de `lm-sparkline` (heartbeat) — traza temporal sin ejes con ventana deslizante, pausa en pestaña oculta y `aria-live` opcional; si el ciclo de vida se complica, valorar `lm-activity-line` como elemento aparte.
   - `heatmap` con escala de color distinta a la opacidad (rampa de tokens `color.chart.*` o color-mix) y soporte de etiquetas de fila más ricas, si las apps piloto lo piden.
7. **Tests de navegador en Alpine/musl sin capas glibc** (opciones pendientes de revisar):
   - Playwright oficial no publica Firefox ni WebKit para musl; `gcompat` y capas de compatibilidad glibc quedan descartados para mantener el entorno nativo.
   - `jclaveau/ci-prebuilds` publica artefactos musl parcheados para Playwright en `jclaveau/playwright-alpine-browsers` / `ghcr.io/jclaveau/playwright-alpine-browsers` (Firefox con Juggler y WebKit WPE/GTK, extraíbles con `skopeo` + `umoci`). Los tags actuales (`ff-1538`, `wk-2336`) corresponden a Playwright `1.62.1`; el proyecto usa `1.66.0` (Firefox 162 / revisión 1586 y WebKit 27.2 / revisión 2405). Hay que revisar el issue upstream `#330` o generar los artefactos de `1.66.0` antes de usarlos.
   - Alternativa para Firefox: `firefox` y `geckodriver` de Alpine con `@vitest/browser-webdriverio` (proveedor comunitario). Cambia el proveedor de browser mode y requiere validar la suite; no cubre WebKit.
   - WebKitGTK del sistema (`webkit2gtk-4.1` 2.48.7 + `WebKitWebDriver`) es anterior al WebKit 27.2 de Playwright 1.66, no es equivalente y necesitaría un proveedor WebDriverIO propio; `chialab/playwright-browser-images` anuncia Alpine pero su imagen final es Ubuntu.

## 16. Registro de decisiones

| Fecha      | Decisión                                                   | Motivo                                                                                                                                                                                                                                                                     |
| ---------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-03 | Nombre Lumbre, paquetes `@lumbre-ui/*`, etiquetas `<lm-*>` | Disponibilidad en npm y coherencia de prefijo                                                                                                                                                                                                                              |
| 2026-12-03 | Implementación propia con Shoelace como inspiración        | Se busca independencia total del código y del build archivado; se reutilizan ideas, no código                                                                                                                                                                              |
| 2026-12-03 | MVP de 10 componentes                                      | Entrega realista frente a la paridad completa                                                                                                                                                                                                                              |
| 2026-12-03 | Repo privado con `main` como rama principal                | Trabajo previo a la publicación                                                                                                                                                                                                                                            |
| 2026-12-03 | Fundamentos antes de componentes                           | Evita que el primer componente fije contratos implícitos y difíciles de cambiar                                                                                                                                                                                            |
| 2026-12-03 | `lm-icon` y `lm-spinner` como primitivas de Fase 0         | El botón los necesita y marcan el patrón de componentes simples                                                                                                                                                                                                            |
| 2026-12-03 | Cierre de las 22 decisiones de diseño y proceso            | Se documentan en la sección 15 para que la Fase 0 no las improvise                                                                                                                                                                                                         |
| 2026-12-03 | Contrato de viewport `data-viewport` + container queries   | Un frame mobile se comporta como mobile aunque el navegador sea ancho                                                                                                                                                                                                      |
| 2026-12-03 | Overlays con `presentation` y diálogo con `layout`         | Contrato único, presentación adaptativa y sin ramificar la app por viewport                                                                                                                                                                                                |
| 2026-12-03 | Contratos de Fase 0 redactados                             | Guían la implementación y evitan decisiones implícitas                                                                                                                                                                                                                     |
| 2026-12-03 | Bun como gestor de workspaces, scripts y tests             | Sustituye a pnpm; `bun.lock` y `bun pm pack` como flujo base                                                                                                                                                                                                               |
| 2026-12-03 | npm CLI solo en el job de publicación                      | Bun aún no soporta OIDC/provenance; se usa npm 11.5.1+ para la cadena de suministro                                                                                                                                                                                        |
| 2026-12-03 | Dirección visual neutra técnica                            | System UI, radio 10, densidad 40 y acento frío; las marcas sobrescriben tokens                                                                                                                                                                                             |
| 2026-12-03 | Dry-run de publicación validado con token local            | El token anterior solo tenía acceso a `@anth-panel`                                                                                                                                                                                                                        |
| 2026-12-03 | Token npm de `@lumbre-ui` configurado                      | La cuenta es owner de `@lumbre-ui`; dry-run con `Access: public`                                                                                                                                                                                                           |
| 2026-12-03 | Publicados `@lumbre-ui/{tokens,core,components}@0.0.0`     | Reserva de nombres; `license: MIT` como supuesto de trabajo                                                                                                                                                                                                                |
| 2026-12-03 | Licencia MIT confirmada                                    | Se añade `LICENSE` a la raíz y a cada paquete; DCO para contribuciones                                                                                                                                                                                                     |
| 2026-12-09 | `lm-combobox` descartado antes de `1.0`                    | Redundante con `lm-select`; la búsqueda inline se compone con input + popover + list                                                                                                                                                                                       |
| 2026-12-09 | `lm-stack`/`lm-cluster` renombrados a `lm-column`/`lm-row` | Los nombres describen el eje y el wrap sin ambigüedad; se mantiene la separación de primitivas                                                                                                                                                                             |
| 2026-12-09 | `lm-dropdown` eliminado antes de `1.0`                     | Se solapa con `lm-select` y `lm-menu`; sin uso previsto en las apps piloto                                                                                                                                                                                                 |
| 2026-12-09 | `lm-list-item` fusionado en `lm-option`                    | Select y list comparten fila, estados y estilos                                                                                                                                                                                                                            |
| 2026-12-09 | `lm-accordion-item` sustituido por `lm-details`            | `<details>/<summary>` cubre el disclosure; el acordeón conserva single y teclado                                                                                                                                                                                           |
| 2026-12-09 | Breadcrumb automatizado por el padre                       | El padre aplica separador, primer item y `auto-current`; el item sigue siendo el hijo                                                                                                                                                                                      |
| 2026-12-09 | `0.1.0` publicado para los cinco paquetes                  | Primer release usable; versionado lockstep y tag `v0.1.0`                                                                                                                                                                                                                  |
| 2026-12-09 | Repositorio público y `main` protegida                     | PR, CI obligatoria, historial lineal, Dependabot, CodeQL y secret scanning                                                                                                                                                                                                 |
| 2026-12-09 | Changesets antiguos eliminados antes de `1.0.0`            | Evitan bumps accidentales; la versión se gestiona manualmente hasta congelar la API                                                                                                                                                                                        |
| 2026-12-09 | Trusted publishing OIDC activo para `@lumbre-ui/*`         | `release.yml` publica con `id-token: write`, sin tokens de larga duración en CI                                                                                                                                                                                            |
| 2026-12-09 | `0.1.1` valida la cadena OIDC + provenance                 | Primer release desde GitHub Actions con attestations SLSA verificadas en el registro                                                                                                                                                                                       |
| 2026-12-09 | `lm-calendar` público y reutilizable en solitario          | El picker compone el calendario; otras vistas pueden usar el grid sin overlay ni formulario                                                                                                                                                                                |
| 2026-12-09 | `lm-date-picker` sobre `lm-calendar`                       | Separa presentación (grid), overlay y semántica de formulario; sigue el patrón padre/hijo                                                                                                                                                                                  |
| 2026-12-09 | `lm-date-range-picker` con rango en el mismo grid          | Dos clics inicio/fin, preview al hover y `FormData` con nombres separados por defecto                                                                                                                                                                                      |
| 2026-12-09 | `lm-time-list` + `lm-time-picker` con tira de pasos        | Sin columnas: una tira vertical de intervalos según `step`; precisión horaria y segundos opcionales                                                                                                                                                                        |
| 2026-12-09 | `lm-color-swatch` + `lm-color-picker` con alfa opcional    | Hex canónico, presets por propiedad y cuentagotas solo si el navegador lo soporta                                                                                                                                                                                          |
| 2026-12-09 | `lm-timezone-list` + `lm-timezone-picker` sin search box   | Typeahead de teclado, IANA canónico, offset calculado por instante y sin favoritos                                                                                                                                                                                         |
| 2026-12-09 | `lm-dropzone` + `DropzoneWatcher` genéricos                | Payloads de ficheros, enlaces, texto, HTML y MIME propio; directorios opt-in con límites                                                                                                                                                                                   |
| 2026-12-10 | Confirmación común de pickers                              | `confirmation="auto"`: sheet confirma, popover no; `always`/`never` permiten forzar el flujo                                                                                                                                                                               |
| 2026-12-10 | `lm-file-picker` sobre dropzone e input nativo             | Validación compartida, lista de rechazados y `FormData` con todos los ficheros bajo el mismo nombre                                                                                                                                                                        |
| 2026-12-10 | Confirmación de pickers implementada en los cinco pickers  | `ConfirmationState` en core: sheet confirma, popover no; `always`/`never` y footer Cancel/Done                                                                                                                                                                             |
| 2026-12-10 | Convención de nombres en core                              | `*Controller` para Lit, `*State` puro, `*Gesture` interacción y `*Watcher` suscripción; Dropzone pendiente                                                                                                                                                                 |
| 2026-12-10 | `lm-file-icon` independiente y reutilizable                | Categorías de anthracite-panel, glifos distintos, emblema legible, colores separados y tamaño externo                                                                                                                                                                      |
| 2026-12-10 | HMR del playground desactivado por defecto                 | Evita recargas al volver del selector de archivos en móvil; `dev:hmr` lo activa en escritorio                                                                                                                                                                              |
| 2026-12-10 | `lm-file-preview` con renderers extensibles                | Registro global con prioridad, renderers por instancia, object URL y texto acotado gestionados por el host                                                                                                                                                                 |
| 2026-12-10 | `lm-flag` con SVG offline                                  | Banderas por país desde flag-icons, assets individuales sin CDN, formas rect/círculo y placeholder accesible                                                                                                                                                               |
| 2026-12-10 | Utilidad de teléfono y `lm-format-phone`                   | `libphonenumber-js/min` en `@lumbre-ui/core/phone`; formatos nacional, internacional, E.164 y RFC 3966                                                                                                                                                                     |
| 2026-12-10 | Playground con shell, rutas y catálogo agrupado            | Sidebar por categorías, búsqueda, deep links, persistencia de tema/viewport y drawer móvil                                                                                                                                                                                 |
| 2026-12-10 | `lm-phone-input` sobre la utilidad de teléfono             | Valor E.164, selector de país localizado, formato nacional/internacional y validación compartida                                                                                                                                                                           |
| 2026-12-12 | Contenido agnóstico, editores y Markdown L1                | Datos y metadatos con resolvers puros, motores opt-in fuera del agregado, `lm-editor` host sin `value`, `lm-code-editor` con adapters y `lm-markdown` con AST neutral y parser propio L1                                                                                   |
| 2026-12-14 | Repositorio en la organización `lumbre-ui`, público        | Branch protection y CodeQL restaurados; trusted publishing reconfigurado para los cinco paquetes publicados. `@lumbre-ui/vue` necesita un primer publish manual antes de crear su trust                                                                                    |
| 2026-12-14 | `@lumbre-ui/vue` publicado con trusted publishing          | Primer publish manual de `0.1.1`, placeholder `0.0.0-stage` deprecado y trust de los seis paquetes apuntando a `lumbre-ui/lumbre-ui`                                                                                                                                       |
| 2026-12-14 | `lm-chart` con renderers opt-in                            | Un elemento con marco, ejes, leyenda y tabla accesible; tipos en módulos que solo exportan, registro explícito de la app, mapas interactivos como elemento aparte (ADR 0008)                                                                                               |
| 2026-12-14 | `lm-sparkline` encolado como elemento independiente        | Tendencia inline sin chrome ni tabla; no encaja como `type` de `lm-chart` porque su contrato de interacción y accesibilidad es distinto. Reutilizará `chart-model` y `chart-scale`                                                                                         |
| 2026-12-14 | `heatmap` como renderer opt-in de `lm-chart`               | Matriz categórica con ejes `matrix`, opacidad secuencial y leyenda de escala; el calendario tipo GitHub se deja como idea de `lm-activity-grid` en el backlog                                                                                                              |
| 2026-12-14 | `geo` como renderer opt-in con proyecciones separadas      | Coropletas sobre features GeoJSON-like (`Polygon`/`MultiPolygon`); la proyección es un objeto en `chart.geo.projection` desde `chart/projections`; el mapa interactivo sigue siendo `lm-map`                                                                               |
| 2026-12-15 | Retirada gradual del `/playground` independiente           | El playground vive embebido en cada página de componente; al completar el DoD manual en `docs/component-dod.md` se elimina la entrada correspondiente de `PLAYGROUND_GROUPS` (conservando sección y loader para docs) y cuando no queden entradas se elimina `/playground` |
| 2026-12-15 | `/playground` independiente eliminado                      | Los 86 componentes tienen el DoD manual cerrado; se retira la ruta, el shell y los demos no asociados a componentes. Las secciones y loaders permanecen para los playgrounds embebidos en `/docs`                                                                          |

| 2026-12-15 | Próxima release `0.2.0` en lockstep | Release menor previa a `1.0.0` con los seis paquetes y peers de React/Vue alineados; se publica con el workflow manual y etiqueta `v0.2.0` |

## 17. Auditoría pre-1.0 (2026-12-15)

### Verificación ejecutada

- Unit: `bun run test:unit` en verde (150 archivos, 1471 tests).
- Browser: Chromium en verde (99 archivos, 664 tests). Firefox y WebKit no arrancan en este host Alpine/musl (ver §15.5.7); CI los ejecuta en Ubuntu.
- `lint`, `typecheck`, `audit` (0 vulnerabilidades), `build`, `check:*`, `size-limit` y `pack:check` en verde.
- Registro npm: los seis paquetes están en `0.1.1`; tags `v0.1.0` y `v0.1.1`. Repositorio público con `main` protegida, CI obligatoria e historial lineal; CodeQL configurado.

### Hallazgos abiertos

1. **Issues de revisión post-merge sin resolver**:
   - `#295` (`lm-chart`): barras con eje x numérico de ancho mínimo; tabla accesible numérica solo con la primera serie; color/patrón polar ligado al índice de porción; huecos categóricos desplazados; `aspect-ratio` inline pisa el token; docs con tooltip «not yet wired» y tokens inexistentes.
   - `#300` (`lm-media-player`): `quality` programático no llega al adapter; el adapter no se remonta al reconectar; fullscreen no sale ni actualiza estado/etiqueta; select de calidad con 2rem (<44px).
   - `#304` (`lm-image-editor`): un recorte personalizado se muestra como Full y no se puede restaurar desde el selector; sliders activos sin `src`; `cropPresetKey` omitido en docs.
   - `#313` (`lm-tree-item`): faltan `value`, `label` y `disabled` en la tabla de API.
   - `#327` (seguimiento): `lm-tree` enfoca nodos deshabilitados con flechas; `lm-color-swatch` no expone el estado deshabilitado en accesibilidad; `lm-field` no rebobina listeners al reconectar; `lm-spinner.browser.test.ts` no restaura tema ni llama `resetViewport()` en `afterEach`.
2. **CodeQL**: 4 alertas abiertas de severidad alta. `js/polynomial-redos` en `packages/router/src/router.ts:102` (conviene corregirla); `js/incomplete-multi-character-sanitization` en `build-icons.mjs` y dos fixtures de test (bajo riesgo).
3. **Configuración de GitHub vs documentación**: secret scanning, push protection y patrones non-provider están desactivados aunque README/PLAN los declaran activos; la protección de `main` exige el check `ci` pero 0 revisiones aprobatorias (CONTRIBUTING pide una); falta `CODE_OF_CONDUCT.md` pese a que el repositorio ya es público. Dependabot sin alertas abiertas.
4. **Release y API**: bump lockstep pendiente de `0.1.1` a `1.0.0` (incluidos peers de React/Vue); 68 componentes en `experimental`, 18 en `beta` y 0 en `stable`; validación con apps piloto y revisión nativa del catálogo español pendientes; el XLIFF está 265/265 traducido en `en`/`es`. La política de changesets desde `1.0.0` no está conectada a CI ni al workflow de release, y el script raíz `release` usa `changeset publish` frente al flujo manual de `release.yml`. El workflow de release no ejecuta lint, browser tests ni `check:*` (depende de CI en `main`).
5. **Deriva documental**: `docs/README.md` enlaza un `components/repl.md` inexistente y omite 13 páginas de componente; `docs/versioning.md` incluye un paquete `@lumbre-ui/icons` inexistente y la limitación obsoleta de repositorio privado; `docs/browser-support.md` repite el token privado; CONTRIBUTING menciona `packages/icons`, protección diferida y DCO duplicado; README desactualizado en estado y faltan 16 componentes en la lista de paquetes; `docs/release.md` dice «all five packages» para `0.1.1`; `THIRD_PARTY_NOTICES.md` omite dependencias runtime actuales y conserva un `@floating-ui/dom` planificado. Metadatos npm sin `homepage`/`bugs`/`keywords`; `@lumbre-ui/tokens` sin presupuesto de tamaño.
6. **Calidad pendiente**: los umbrales de cobertura y la regresión visual del PLAN no están configurados en Vitest/CI; el build del sitio emite warnings por chunks >500 kB y un import dinámico inefectivo de `code/index.js`.

### Resolución (2026-12-15)

- Corregidos los hallazgos de `#295`, `#300`, `#304`, `#313` y `#327`, las alertas de CodeQL, la deriva documental, los metadatos npm, los presupuestos de tokens y el workflow de release; activados secret scanning y push protection; añadido `CODE_OF_CONDUCT.md`. Changesets queda documentado como follow-up post-`1.0.0` y se retiró el script raíz `release` obsoleto.
- Nuevos hallazgos encontrados en el camino y corregidos: el `sideEffects` de `@lumbre-ui/components` no cubría los chunks compartidos con hash generados por Vite, por lo que esbuild los ignoraba y un consumidor podía perder registros de componentes; se cambió el build de componentes a una compilación por entry (sin chunks compartidos) manteniendo `sideEffects` solo en los entries, y se recalibró el presupuesto de `lm-svg-editor` de 6 a 16 kB. También se eliminó del README la referencia al proxy interno, se actualizó el estado/listado de componentes y se documentaron los umbrales de calidad reales (cobertura y diff visual automatizados quedan como follow-up).
- Bloqueantes externos que permanecen antes de `1.0.0`: validación con apps piloto, revisión nativa del catálogo español, promoción de estados `experimental`/`beta` a `stable`, bump lockstep a `1.0.0` y publicación. `secret_scanning_non_provider_patterns` y `secret_scanning_validity_checks` no se pudieron activar vía API (quedan desactivados). `size-limit` mantiene warnings de `empty-import-meta` al medir el entry de flags en formato IIFE.
