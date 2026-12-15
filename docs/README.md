# Documentation

Normative contracts live here. They are written in English because they are part of the public project documentation; the plan and ADRs remain in Spanish.

The same pages are published by `apps/site` (`bun run dev`, route `/docs`), which adds navigation and a generated API reference alongside the Markdown sources.

## Contracts

- [API guidelines](./api-guidelines.md) — public surface, naming, state, events, composition, DoD.
- [Agnostic content](./agnostic-content.md) — plain inputs, pure resolvers, pluggable engines and safe fallbacks.
- [Accessibility](./accessibility.md) — WCAG 2.2 AA, keyboard, focus, ARIA, testing.
- [Theming](./theming.md) — token layers, light/dark, scopes, cascade layers.
- [Responsive](./responsive.md) — viewport modes, controller, container queries, adaptive presentations.
- [Testing](./testing.md) — shared helpers, viewport fixtures and conventions.
- [SSR](./ssr.md) — server rendering, hydration, overlays, frameworks.
- [i18n](./i18n.md) — `@lit/localize` runtime catalogs, locale resolution, RTL.
- [Browser support](./browser-support.md) — baseline, features, polyfills, test matrix.
- [Versioning](./versioning.md) — lockstep, SemVer, changesets, deprecation.
- [Release](./release.md) — publicación manual, verificación y tag.

## Guides

- [Component catalog](./component-catalog.md) — usage, composition and keep/drop review.
- [Component DoD checklist](./component-dod.md) — evidence matrix and manual audit checklist for every public custom element.
- [Markdown conformance](./markdown-conformance.md) — L1 scope and the L2/L3 roadmap.
- [Table ↔ cards recipe](./recipes/table-cards.md) — responsive switch from a table to cards.
- [REPL recipe](./recipes/repl.md) — prompt, console and an injected evaluator.
- [Core](./core.md)
- [Router](./router.md)
- [React](./react.md)
- [Vue](./vue.md)
- [Form controls](./form-controls.md)
- [Framework tabs](./framework-tabs.md)

## Components

- [Accordion](./components/accordion.md)
- [Alert](./components/alert.md)
- [Badge](./components/badge.md)
- [Breadcrumb](./components/breadcrumb.md)
- [Breadcrumb item](./components/breadcrumb-item.md)
- [Button](./components/button.md)
- [Calendar](./components/calendar.md)
- [Card](./components/card.md)
- [Checkbox](./components/checkbox.md)
- [Code](./components/code.md)
- [Code editor](./components/code-editor.md)
- [Color picker](./components/color-picker.md)
- [Color swatch](./components/color-swatch.md)
- [Column](./components/column.md)
- [Console](./components/console.md)
- [Date picker](./components/date-picker.md)
- [Date range picker](./components/date-range-picker.md)
- [Details](./components/details.md)
- [Dialog](./components/dialog.md)
- [Divider](./components/divider.md)
- [Drawer](./components/drawer.md)
- [Dropzone](./components/dropzone.md)
- [Editor](./components/editor.md)
- [Empty state](./components/empty-state.md)
- [Field](./components/field.md)
- [File icon](./components/file-icon.md)
- [File picker](./components/file-picker.md)
- [Form](./components/form.md)
- [Format bytes](./components/format-bytes.md)
- [Format date](./components/format-date.md)
- [Format number](./components/format-number.md)
- [Grid](./components/grid.md)
- [Icon](./components/icon.md)
- [Input](./components/input.md)
- [Keyboard](./components/keyboard.md)
- [Keyboard key](./components/keyboard-key.md)
- [List](./components/list.md)
- [Markdown](./components/markdown.md)
- [Menu](./components/menu.md)
- [Menu item](./components/menu-item.md)
- [Option](./components/option.md)
- [Page grid](./components/page-grid.md)
- [Pagination](./components/pagination.md)
- [Panel](./components/panel.md)
- [Panel zone](./components/panel-zone.md)
- [Panel group](./components/panel-group.md)
- [Popover](./components/popover.md)
- [Progress](./components/progress.md)
- [Prompt](./components/prompt.md)
- [Radio](./components/radio.md)
- [Radio group](./components/radio-group.md)
- [Relative time](./components/relative-time.md)
- [REPL](./components/repl.md)
- [Row](./components/row.md)
- [Scrollbar](./components/scrollbar.md)
- [Select](./components/select.md)
- [Skeleton](./components/skeleton.md)
- [Slider](./components/slider.md)
- [Spinner](./components/spinner.md)
- [Switch](./components/switch.md)
- [Table](./components/table.md)
- [Tabs](./components/tabs.md)
- [Tab](./components/tab.md)
- [Terminal](./components/terminal.md)
- [Textarea](./components/textarea.md)
- [Time list](./components/time-list.md)
- [Time picker](./components/time-picker.md)
- [Time zone list](./components/timezone-list.md)
- [Time zone picker](./components/timezone-picker.md)
- [Toast](./components/toast.md)
- [Tooltip](./components/tooltip.md)
- [Tree](./components/tree.md)
- [Tree item](./components/tree-item.md)
- [Window](./components/window.md)

## Design

- [Visual direction](./visual-direction.md) — personality, palette, type, shape, density, motion.

## Architecture decisions

- [ADR index](./adr/README.md)

## Project-level documents

- [Plan](../PLAN.md) (Spanish)
- [Contributing](../CONTRIBUTING.md)
- [Security](../SECURITY.md)
