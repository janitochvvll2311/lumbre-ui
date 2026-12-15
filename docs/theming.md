# Theming

Status: **normative**. Theming is CSS-only; there is no JavaScript theme API. The palette and scales come from [visual-direction.md](./visual-direction.md).

## 1. Principles

- Components never hardcode colors, spacing, radii or shadows.
- Tokens are the only customization contract.
- Semantic tokens are the public layer; primitive tokens are an implementation detail.
- Theme changes must not require a re-render.
- Dark mode must work before hydration and without a flash.

## 2. Token layers

| Layer     | Example                                       | Public | Purpose                     |
| --------- | --------------------------------------------- | ------ | --------------------------- |
| Primitive | `--lm-color-blue-600`, `--lm-space-3`         | No     | Raw scales                  |
| Semantic  | `--lm-color-surface`, `--lm-color-text-muted` | Yes    | Meaning                     |
| Mode      | `[data-viewport="mobile"]` overrides          | Yes    | Density and measurements    |
| Brand     | `[data-lm-brand="acme"]` overrides            | Yes    | Product identity            |
| Component | `--lm-button-bg`                              | Yes    | Per-component customization |

Components consume semantic tokens. Component tokens fall back to semantic tokens:

```css
:host {
  --lm-button-bg: var(--lm-color-primary);
  background: var(--lm-button-bg);
}
```

## 3. Naming

`--lm-{category}-{role}-{state}`

Examples:

- `--lm-color-surface-raised`
- `--lm-color-text-muted`
- `--lm-space-3`
- `--lm-radius-md`
- `--lm-shadow-sm`
- `--lm-duration-fast`
- `--lm-button-bg-hover`

Use kebab-case and no abbreviations beyond the established scale names.

## 4. Source and build

- Source: DTCG JSON in `packages/tokens/src`.
- Build outputs:
  - `tokens.css` with custom properties.
  - `tokens.js` and `tokens.d.ts` with typed values.
  - Documentation tables generated from the same source.
- The build validates references and fails on missing tokens.
- Tokens are reviewed like code; changes need a changeset once changeset enforcement is enabled after `1.0.0`.

## 5. Light and dark

- The root sets `color-scheme: light dark`.
- Token values use `light-dark()`.
- `data-lm-theme="light"` or `data-lm-theme="dark"` forces a theme on any ancestor.
- Without the attribute, the operating system decides.
- No JavaScript is required to switch themes.
- Components must not read the theme in JavaScript.

## 6. Scopes

Themes can be nested:

```html
<html data-lm-theme="dark">
  <section data-lm-brand="acme">...</section>
  <section data-lm-theme="light">...</section>
</html>
```

- Global tokens live on `:root`.
- Brand overrides live on `[data-lm-brand]`.
- Component overrides can be set on the element or an ancestor.

## 7. Component customization

Two public surfaces:

1. **CSS custom properties** for values.
2. **`::part()`** for structure and layout.

```css
lm-button::part(base) {
  border-radius: var(--lm-radius-lg);
}
```

Do not depend on internal class names or DOM structure.

## 8. Cascade layers

Declared once in the tokens package:

```css
@layer lm.reset, lm.tokens, lm.base, lm.components, lm.utilities;
```

- Reset rules use `:where()` to keep specificity low.
- Component styles live in `lm.components`.
- Consumer overrides go in a later layer or unlayered CSS.
- Avoid `!important`.

## 9. Mode and density

Viewport mode changes density and measurements, not typography:

```css
[data-viewport='tablet'] {
  --lm-page-gutter: 1.25rem;
  --lm-sidebar-width: 15rem;
}

[data-viewport='mobile'] {
  --lm-control-height-md: 2.75rem;
  --lm-page-gutter: 1rem;
  --lm-content-max: 100%;
}
```

Font sizes stay stable to avoid zoom and legibility issues.

## 10. High contrast and forced colors

- Respect `prefers-contrast` with stronger borders and text.
- In `forced-colors`, use `Canvas`, `CanvasText`, `Highlight` and `ButtonText`.
- Keep focus rings visible.
- Test with Playwright's `forcedColors: 'active'`.

## 11. Public contract

Token names, documented component tokens and `::part` names are public API. Renaming them is a breaking change. Internal primitive names may change.

## 12. Examples

Force dark mode for a section:

```html
<section data-lm-theme="dark">...</section>
```

Brand override:

```css
[data-lm-brand='acme'] {
  --lm-color-primary: #0b6bcb;
  --lm-radius-md: 0.25rem;
}
```

Per-instance override:

```html
<lm-button style="--lm-button-bg: var(--lm-color-danger)">Delete</lm-button>
```

## 13. Definition of Done

- [ ] No hardcoded colors or spacing in the component.
- [ ] Light, dark and high contrast checked.
- [ ] Component tokens documented.
- [ ] `::part` names documented.
- [ ] Nested theme scopes tested.
- [ ] Visual regression in both themes.
