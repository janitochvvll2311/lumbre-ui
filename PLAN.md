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
| Estrategia de arranque | Híbrida: core propio + portar de Shoelace (MIT) solo lo necesario |
| Alcance de la primera versión | 8–10 componentes públicos esenciales |
| Integraciones previstas | Tema claro/oscuro, SSR, i18n, wrappers React/Vue |
| Contexto de uso | Librería independiente y base de apps propias |
| Licencia | MIT al publicar (por confirmar antes del primer release) |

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

## 3. Estrategia híbrida

1. **Core propio y pequeño**: clase base, utilidades, controllers y convenciones modernas. Nada de heredar el build ni la estructura de Shoelace.
2. **Portar componentes puntuales** de Shoelace 2.x cuando aporten valor (por ejemplo, lógica de formularios o de overlay), adaptándolos a los tokens y a la API de Lumbre.
3. **Conservar la licencia MIT y los avisos de copyright** de cualquier código portado, en `THIRD_PARTY_NOTICES.md`.
4. **Usar la plataforma antes que JavaScript**: `<dialog>` para modales, Popover API para capas flotantes, `ElementInternals` para formularios, `light-dark()` para temas.

Shoelace es MIT: se puede reutilizar conservando el aviso. Web Awesome no se usa como dependencia.

## 4. Stack

- **Lit 3** + **TypeScript** en modo estricto.
- **pnpm** como gestor de workspace.
- **Vite** en library mode, con múltiples entries por componente.
- **Vitest** en modo browser con **Playwright** (Chromium, Firefox, WebKit).
- **axe-core** para accesibilidad y pruebas de regresión visual con Playwright.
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
├─ .changeset/
├─ .github/workflows/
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

## 7. Convenciones de API

- Atributos en kebab-case; propiedades en camelCase.
- Booleanos como atributos presenciales.
- `reflect: true` solo cuando sea necesario para CSS o para el DOM.
- Eventos con prefijo `lm-` (`lm-change`, `lm-input`), `bubbles: true`, `composed: true` y `detail` tipado.
- Nombres de slots y partes en kebab-case y documentados.
- Sin API de configuración global mutable; el theming va por tokens.
- SemVer estricto. Mientras la API no sea estable, versiones `0.x`.

## 8. Distribución y DX

- Publicación ESM sin bundling, con entry por componente.
- `exports` map explícito y `sideEffects: false` salvo módulos de registro.
- Compatible con `<script type="module">`, import maps y CDNs.
- Custom Elements Manifest para:
  - Tablas de API en la documentación.
  - Autocompletado y tipos en editores.
  - Generación de wrappers React/Vue.
- Wrappers React con `@lit/react` y codegen desde el CEM.
- Releases con Changesets, tags y provenance de npm.

## 9. Testing y CI

- **Unitarios**: lógica pura y controllers con Vitest.
- **Browser**: renderizado, eventos, formularios, foco y overlays en los tres motores.
- **Accesibilidad**: axe en cada componente y pruebas de teclado.
- **Visual**: capturas de regresión con Playwright.
- **SSR**: render en servidor sin errores y markup estable.
- **Tamaño**: `size-limit` por entry para evitar regresiones.
- **CI**: lint, typecheck, test, build y `npm pack` en cada PR; publicación manual desde `main`.

## 10. Roadmap

### Fase 0 — Bootstrap y vertical slice

- Monorepo pnpm, TypeScript estricto, Vite y estructura de paquetes.
- `@lumbre-ui/tokens` con capa primitiva y semántica.
- `@lumbre-ui/core` con `LumbreElement` y `FormControlController`.
- `<lm-button>` completo: variantes, tamaños, `loading`, `disabled`, slots de icono, `::part`.
- Tests, axe, historia y documentación del botón.
- CI, Changesets y publish en `dry-run`.
- Esqueleto de docs con API generada desde el CEM.

**Criterio de salida:** `pnpm install && pnpm build && pnpm test` en verde en local y CI; botón usable por CDN; cero violaciones de axe.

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
- i18n con catálogos de locale.
- Documentación pública.
- Congelación de API y release `1.0.0`.

## 11. MVP: 8–10 componentes públicos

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

`lm-field`, `lm-label` y `lm-help-text` son primitivas de apoyo y no cuentan en el total.

## 12. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Overlays y posicionamiento | Usar plataforma (`<dialog>`, Popover API) y aislar el fallback en un controller |
| Combobox y date-picker son caros | Posponerlos a Fase 4 y validar necesidad real |
| Cross-browser (Safari/Firefox) | Matriz Playwright desde Fase 0 |
| Mantenimiento a largo plazo | Catálogo acotado; portar de Shoelace en vez de reescribir |
| Regresiones visuales | Tests de captura y revisión en PR |
| API prematura | Mantener `0.x`, documentar deprecaciones y congelar en `1.0` |
| Confusión de marca con `lumbre` sin scope | Publicar siempre bajo `@lumbre-ui/*` y registrar la org pronto |

## 13. Próximos pasos

1. Confirmar licencia (MIT) antes del primer release público.
2. Crear la organización `lumbre-ui` en npm y publicar un `0.0.0` de reserva.
3. Ejecutar la Fase 0.
4. Abrir el primer PR con el vertical slice de `<lm-button>`.

## 14. Registro de decisiones

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-03 | Nombre Lumbre, paquetes `@lumbre-ui/*`, etiquetas `<lm-*>` | Disponibilidad en npm y coherencia de prefijo |
| 2026-12-03 | Estrategia híbrida con core propio | Evita heredar el build archivado de Shoelace sin renunciar a código MIT probado |
| 2026-12-03 | MVP de 10 componentes | Entrega realista frente a la paridad completa |
| 2026-12-03 | Repo privado con `main` como rama principal | Trabajo previo a la publicación |
