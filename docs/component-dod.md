# Component Definition of Done checklist

Status: **audit**. Each row records the repository evidence for one public custom
element. Manual checks are listed per component after the matrix; an unchecked
manual box means the audit still needs a human pass before `1.0`.

## Criteria

| Gate | Evidence |
| --- | --- |
| Docs | Page under `docs/components/` with status, examples, API, accessibility and related links. |
| Preview | Default live example configured in `apps/site/src/docs/previews.ts` and mounted after the page title. |
| Playground | Configuration playground mapped in `apps/site/src/docs/component-pages.ts` and rendered before related links. |
| Unit | Unit test file next to the component source. |
| Browser | Browser test file next to the component source. |
| Axe | Browser test runs `expectAxeClean()`. |
| SSR | Fixture entry in `test-utils/ssr-fixture-manifest.ts`. |
| Size | Budget in `.size-limit.json` (subcomponents may inherit the parent entry budget). |
| Wrappers | React and Vue wrappers generated for the element. |
| Manual | Keyboard, screen reader, RTL, reduced motion, forced colors, locales, visual states and responsive modes. |

## Automated evidence matrix

`47/86` components have no automated gaps. Regenerate this
file with `node scripts/component-dod.mjs` after changing tests, docs or
playground mappings.

| Component | Docs | Preview | Playground | Unit | Browser | Axe | SSR | Size | Wrappers | Pending |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `lm-accordion` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-alert` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 2 kB | ✓ | browser test |
| `lm-badge` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 2 kB | ✓ | — |
| `lm-bitmap-editor` | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 10 kB | ✓ | docs: examples |
| `lm-breadcrumb` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 2 kB | ✓ | — |
| `lm-breadcrumb-item` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 2 kB (parent) | ✓ | — |
| `lm-button` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-calendar` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-card` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 2 kB | ✓ | — |
| `lm-chart` | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | docs: related |
| `lm-checkbox` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 4 kB | ✓ | axe coverage |
| `lm-code` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 6 kB | ✓ | — |
| `lm-code-editor` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 14 kB | ✓ | — |
| `lm-color-picker` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | — |
| `lm-color-swatch` | — | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 4 kB | ✓ | docs: accessibility; browser test |
| `lm-column` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 2 kB | ✓ | axe coverage |
| `lm-console` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-date-picker` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | — |
| `lm-date-range-picker` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | — |
| `lm-details` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 2 kB | ✓ | — |
| `lm-dialog` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-divider` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 2 kB | ✓ | — |
| `lm-drawer` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-dropzone` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-editor` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-empty-state` | — | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 2 kB | ✓ | docs: accessibility; browser test |
| `lm-field` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 2 kB | ✓ | browser test |
| `lm-file-icon` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 6 kB | ✓ | — |
| `lm-file-picker` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | — |
| `lm-file-preview` | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | docs: related |
| `lm-flag` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-form` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 2 kB | ✓ | browser test |
| `lm-format-bytes` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 2 kB | ✓ | browser test |
| `lm-format-date` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 2 kB | ✓ | browser test |
| `lm-format-number` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 2 kB | ✓ | browser test |
| `lm-format-phone` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 2 kB | ✓ | browser test |
| `lm-grid` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 2 kB | ✓ | axe coverage |
| `lm-icon` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-image-editor` | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | docs: examples |
| `lm-image-preview` | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | docs: examples |
| `lm-input` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 4 kB | ✓ | axe coverage |
| `lm-keyboard` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 2 kB | ✓ | — |
| `lm-keyboard-key` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 2 kB (parent) | ✓ | — |
| `lm-list` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 4 kB | ✓ | browser test |
| `lm-map` | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | docs: examples |
| `lm-markdown` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 10 kB | ✓ | — |
| `lm-media-player` | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | docs: examples |
| `lm-menu` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 6 kB | ✓ | — |
| `lm-menu-item` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 6 kB (parent) | ✓ | — |
| `lm-option` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 2 kB | ✓ | — |
| `lm-page-grid` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 2 kB | ✓ | axe coverage |
| `lm-pagination` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-panel` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-panel-group` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 10 kB | ✓ | — |
| `lm-panel-zone` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | — |
| `lm-phone-input` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 10 kB | ✓ | — |
| `lm-popover` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 4 kB | ✓ | browser test |
| `lm-progress` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 2 kB | ✓ | browser test |
| `lm-prompt` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 6 kB | ✓ | — |
| `lm-radio` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 4 kB | ✓ | axe coverage |
| `lm-radio-group` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 4 kB | ✓ | axe coverage |
| `lm-relative-time` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 2 kB | ✓ | browser test |
| `lm-row` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 2 kB | ✓ | axe coverage |
| `lm-scrollbar` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 2 kB | ✓ | — |
| `lm-select` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 6 kB | ✓ | — |
| `lm-skeleton` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 2 kB | ✓ | browser test |
| `lm-slider` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 4 kB | ✓ | axe coverage |
| `lm-sparkline` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-spinner` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 2 kB | ✓ | axe coverage |
| `lm-svg-editor` | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 6 kB | ✓ | docs: examples |
| `lm-switch` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 4 kB | ✓ | axe coverage |
| `lm-tab` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 6 kB (parent) | ✓ | — |
| `lm-table` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 4 kB | ✓ | browser test |
| `lm-tabs` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 6 kB | ✓ | — |
| `lm-terminal` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-textarea` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ 4 kB | ✓ | axe coverage |
| `lm-time-list` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 6 kB | ✓ | browser test |
| `lm-time-picker` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | — |
| `lm-timezone-list` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 6 kB | ✓ | — |
| `lm-timezone-picker` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 8 kB | ✓ | — |
| `lm-toast` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-tooltip` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 4 kB | ✓ | — |
| `lm-tree` | — | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 4 kB | ✓ | docs: accessibility; browser test |
| `lm-tree-item` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | ✓ 4 kB (parent) | ✓ | browser test |
| `lm-vector-editor` | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 10 kB | ✓ | docs: examples |
| `lm-window` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 6 kB | ✓ | — |

## Manual audit checklist

- [ ] `lm-accordion` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-alert` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-badge` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-bitmap-editor` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-breadcrumb` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-breadcrumb-item` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-button` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-calendar` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-card` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-chart` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-checkbox` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-code` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-code-editor` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-color-picker` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-color-swatch` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-column` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-console` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-date-picker` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-date-range-picker` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-details` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-dialog` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-divider` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-drawer` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-dropzone` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-editor` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-empty-state` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-field` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-file-icon` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-file-picker` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-file-preview` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-flag` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-form` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-format-bytes` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-format-date` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-format-number` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-format-phone` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-grid` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-icon` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-image-editor` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-image-preview` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-input` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-keyboard` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-keyboard-key` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-list` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-map` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-markdown` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-media-player` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-menu` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-menu-item` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-option` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-page-grid` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-pagination` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-panel` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-panel-group` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-panel-zone` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-phone-input` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-popover` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-progress` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-prompt` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-radio` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-radio-group` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-relative-time` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-row` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-scrollbar` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-select` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-skeleton` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-slider` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-sparkline` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-spinner` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-svg-editor` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-switch` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-tab` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-table` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-tabs` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-terminal` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-textarea` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-time-list` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-time-picker` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-timezone-list` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-timezone-picker` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-toast` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-tooltip` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-tree` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-tree-item` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-vector-editor` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
- [ ] `lm-window` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.
