# Component catalog

Status: **review**. This page records what each public element is for, what it
composes with and whether it is worth keeping before `1.0`.

Decision values:

- **Keep**: clear primitive or recurring behavior.
- **Keep (experimental)**: valid, but still needs validation with pilot apps.
- **Review**: works, but could be replaced by composition or plain CSS.
- **Dropped**: removed from the catalog.

## Foundations

| Tag                | Use                                            | Composes with                 | Decision |
| ------------------ | ---------------------------------------------- | ----------------------------- | -------- |
| `lm-icon`          | Icon from the temporary Lucide-backed set      | Buttons, fields, lists, menus | Keep     |
| `lm-spinner`       | Indeterminate loading indicator                | Buttons, empty states, tables | Keep     |
| `lm-badge`         | Small status or count label                    | Cards, list items, tabs       | Keep     |
| `lm-divider`       | Semantic separator                             | Cards, menus, panels          | Keep     |
| `lm-scrollbar`     | Custom scrollbar styling for scroll containers | Panels, tables, lists         | Review   |
| `lm-format-bytes`  | Localized byte sizes                           | Tables, file lists            | Keep     |
| `lm-format-date`   | Localized date/time formatting                 | Tables, cards, details        | Keep     |
| `lm-format-number` | Localized numbers                              | Tables, metrics               | Keep     |
| `lm-relative-time` | “3 minutes ago” formatting                     | Activity lists, comments      | Keep     |

## Layout

| Tag            | Use                                        | Composes with        | Decision |
| -------------- | ------------------------------------------ | -------------------- | -------- |
| `lm-stack`     | Vertical rhythm with consistent gaps       | Any content          | Keep     |
| `lm-cluster`   | Wrapping horizontal group                  | Toolbars, tag rows   | Keep     |
| `lm-grid`      | Responsive auto grid                       | Cards, dashboards    | Keep     |
| `lm-page-grid` | 12/8/4 page columns per viewport           | App shells           | Keep     |
| `lm-card`      | Surface with header, body and footer slots | Grids, lists, panels | Review   |

## Forms

| Tag              | Use                                                    | Composes with          | Decision |
| ---------------- | ------------------------------------------------------ | ---------------------- | -------- |
| `lm-field`       | Label, help, error and ARIA wiring for custom controls | Any form control       | Keep     |
| `lm-form`        | Native form coordination and reset                     | All form controls      | Keep     |
| `lm-input`       | Single-line text and common input types                | Field, form, popover   | Keep     |
| `lm-textarea`    | Multi-line text                                        | Field, form            | Keep     |
| `lm-checkbox`    | Boolean or multi-select                                | Field, form            | Keep     |
| `lm-switch`      | Immediate boolean setting                              | Field, form            | Keep     |
| `lm-radio`       | Option inside a radio group                            | Radio group            | Keep     |
| `lm-radio-group` | Single choice from a short list                        | Field, form            | Keep     |
| `lm-slider`      | Numeric range with steps                               | Field, form            | Keep     |
| `lm-select`      | Form-associated closed select with rich options        | Form, dialog, drawer   | Keep     |
| `lm-option`      | Rich option item                                       | Select, dropdown, menu | Keep     |

`lm-combobox` was dropped. For short lists use `lm-select`; for inline search
compose `lm-input` + `lm-popover` + `lm-list`/`lm-option` + `lm-empty-state`;
for modal search use `lm-command-palette`.

## Overlays and feedback

| Tag                  | Use                                            | Composes with           | Decision            |
| -------------------- | ---------------------------------------------- | ----------------------- | ------------------- |
| `lm-tooltip`         | Short, non-interactive description             | Any trigger             | Keep                |
| `lm-popover`         | Generic anchored surface with dialog semantics | Forms, lists, menus     | Keep                |
| `lm-dialog`          | Centered modal decision surface                | Forms, tables, details  | Keep                |
| `lm-drawer`          | Side or bottom modal panel                     | Forms, filters, details | Keep                |
| `lm-dropdown`        | Anchored single-select of rich options         | Options, buttons        | Review              |
| `lm-toast`           | Transient global notification                  | App shell               | Keep                |
| `lm-alert`           | Inline semantic message                        | Forms, cards, pages     | Keep                |
| `lm-progress`        | Determinate or indeterminate progress          | Tables, uploads         | Keep                |
| `lm-skeleton`        | Loading placeholder shapes                     | Lists, tables, cards    | Keep                |
| `lm-empty-state`     | Empty or zero-results message                  | Tables, lists, search   | Keep                |
| `lm-command-palette` | Modal searchable command list                  | Command item            | Keep (experimental) |
| `lm-command-item`    | Command with keywords and shortcut             | Command palette         | Keep (experimental) |

`lm-dropdown` overlaps with `lm-select` (rich single selection) and `lm-menu`
(actions). Keep it only if apps need a non-form rich picker; otherwise prefer
select or menu and drop it before `1.0`.

## Navigation and data

| Tag                  | Use                                      | Composes with                     | Decision            |
| -------------------- | ---------------------------------------- | --------------------------------- | ------------------- |
| `lm-accordion`       | Expandable sections                      | Accordion item                    | Keep                |
| `lm-accordion-item`  | Header and panel pair                    | Accordion                         | Keep                |
| `lm-tabs`            | Horizontal tab navigation                | Tab, panels                       | Keep                |
| `lm-tab`             | Tab trigger and panel label              | Tabs                              | Keep                |
| `lm-menu`            | Navigation or action menu with submenus  | Menu item, safe triangle          | Keep                |
| `lm-menu-item`       | Menu row, link or submenu trigger        | Menu                              | Keep                |
| `lm-breadcrumb`      | Hierarchical location                    | Breadcrumb item                   | Keep                |
| `lm-breadcrumb-item` | Breadcrumb link or current page          | Breadcrumb                        | Keep                |
| `lm-pagination`      | Page navigation                          | Tables, lists                     | Keep                |
| `lm-list`            | Selectable vertical list                 | List item                         | Keep                |
| `lm-list-item`       | Rich list row                            | List                              | Keep                |
| `lm-table`           | Simple semantic table                    | Empty state, skeleton, pagination | Keep                |
| `lm-tree`            | Hierarchical selection with lazy loading | Tree item, menu                   | Keep (experimental) |
| `lm-tree-item`       | Tree node                                | Tree                              | Keep (experimental) |

## Panels and workspace

| Tag              | Use                                     | Composes with           | Decision            |
| ---------------- | --------------------------------------- | ----------------------- | ------------------- |
| `lm-panel`       | Draggable, closable panel               | Panel zone, panel group | Keep                |
| `lm-panel-zone`  | Drop target and tab strip               | Panel, panel group      | Keep                |
| `lm-panel-group` | Docking, splitting, proportional resize | Zones, panels           | Keep                |
| `lm-window`      | Floating window with drag and resize    | Panel group, tabs       | Keep (experimental) |

## Dropped

| Tag           | Reason                                                                                       |
| ------------- | -------------------------------------------------------------------------------------------- |
| `lm-combobox` | Redundant with `lm-select` and composable from input + popover + list; removed before `1.0`. |

## Main overlaps to resolve before `1.0`

1. **`lm-dropdown` vs `lm-select` vs `lm-menu`**: choose one rich picker and one
   action menu; drop the middle layer if no pilot app needs it.
2. **`lm-card` vs plain layout**: keep only if its slots and states carry real
   behavior; otherwise document a recipe with `lm-stack` and tokens.
3. **`lm-scrollbar`**: keep only if custom scrollbars are a real product need.
4. **`lm-window`**: validate with a pilot app; it overlaps with panel groups.
5. **`lm-command-palette`**: keep if global keyboard navigation is a product
   requirement; otherwise compose dialog + input + list.
