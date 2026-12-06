# Visual direction

Status: **accepted** for the core. Brand overrides are expected.

## 1. Personality

Lumbre is a **neutral technical product system**:

- precise, calm and low-chrome;
- dense but breathable;
- subtle depth through borders and small shadows;
- no decorative gradients, glows or brand illustration in the core;
- brand personality lives in a token override, not in the components.

Anti-references: glossy SaaS dashboards, heavy neumorphism, oversized marketing typography inside product UI.

## 2. References

- **Anthracite Panel**: dark, cool, blue accent, compact data surfaces. It should work as a near-default dark brand.
- **Ranchito**: warm, light, editorial. It should work through a brand override, including a display font.

The core must support both without branching components.

## 3. Color

### Primitive neutrals

| Token              | Value     |
| ------------------ | --------- |
| `--lm-neutral-0`   | `#ffffff` |
| `--lm-neutral-50`  | `#f6f7f9` |
| `--lm-neutral-100` | `#eceff4` |
| `--lm-neutral-200` | `#dfe3ea` |
| `--lm-neutral-300` | `#c9cfda` |
| `--lm-neutral-400` | `#98a1b3` |
| `--lm-neutral-500` | `#6b7486` |
| `--lm-neutral-600` | `#4b5364` |
| `--lm-neutral-700` | `#343b4a` |
| `--lm-neutral-800` | `#232936` |
| `--lm-neutral-900` | `#141821` |
| `--lm-neutral-950` | `#0b0d12` |

### Accent

| Token             | Value     |
| ----------------- | --------- |
| `--lm-accent-300` | `#9db9ff` |
| `--lm-accent-400` | `#7aa2ff` |
| `--lm-accent-500` | `#5b7cfa` |
| `--lm-accent-600` | `#4666e0` |
| `--lm-accent-700` | `#3b56c4` |

### Semantic tones

| Tone    | Fill      | Text      |
| ------- | --------- | --------- |
| Success | `#1f9d74` | `#0e7a57` |
| Warning | `#a86b00` | `#8a5a00` |
| Danger  | `#c92a3a` | `#b42333` |

Fill tokens are for non-text UI (icons, bars, borders). Text tokens meet 4.5:1 on light surfaces.

### Semantic tokens

| Token                       | Light     | Dark      |
| --------------------------- | --------- | --------- |
| `--lm-color-bg`             | `#f6f7f9` | `#0b0d12` |
| `--lm-color-surface`        | `#ffffff` | `#141821` |
| `--lm-color-surface-raised` | `#ffffff` | `#1a1f2b` |
| `--lm-color-surface-sunken` | `#eceff4` | `#141821` |
| `--lm-color-border`         | `#dfe3ea` | `#2a3142` |
| `--lm-color-border-strong`  | `#c9cfda` | `#3a4560` |
| `--lm-color-text`           | `#16181d` | `#e8ebf2` |
| `--lm-color-text-muted`     | `#5b6472` | `#8f98ab` |
| `--lm-color-accent`         | `#4666e0` | `#7aa2ff` |
| `--lm-color-accent-soft`    | `#e8edff` | `#23304f` |
| `--lm-color-accent-text`    | `#2a3f9e` | `#9db9ff` |
| `--lm-color-on-accent`      | `#ffffff` | `#0b0d12` |
| `--lm-color-focus`          | `#4666e0` | `#9db9ff` |
| `--lm-color-success`        | `#1f9d74` | `#52d1a4` |
| `--lm-color-success-text`   | `#0e7a57` | `#52d1a4` |
| `--lm-color-warning`        | `#a86b00` | `#f3c969` |
| `--lm-color-warning-text`   | `#8a5a00` | `#f3c969` |
| `--lm-color-danger`         | `#c92a3a` | `#ff7d8a` |
| `--lm-color-danger-text`    | `#b42333` | `#ff7d8a` |

### Contrast

Measured against the surface of each theme:

| Pair                      | Light | Dark  |
| ------------------------- | ----- | ----- |
| Text / background         | 16.57 | 16.29 |
| Muted text / background   | 5.58  | 6.71  |
| Accent / background       | 4.96  | 7.81  |
| On-accent / accent        | 4.96  | 7.81  |
| Success text / background | 5.33  | 9.32  |
| Warning text / background | 5.93  | 11.31 |
| Danger text / background  | 6.50  | 7.23  |

All text pairs meet WCAG 2.2 AA. Success and warning fills are UI-only (≥ 3:1). Re-validate whenever a value changes.

## 4. Typography

```css
--lm-font-sans: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
--lm-font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
--lm-font-display: var(--lm-font-sans);
```

`--lm-font-display` is a brand hook. The core does not ship a display webfont.

| Token            | Size / line | Use                 |
| ---------------- | ----------- | ------------------- |
| `--lm-text-xs`   | 12 / 16     | Captions, badges    |
| `--lm-text-sm`   | 13 / 18     | Dense UI, help text |
| `--lm-text-base` | 14 / 20     | Controls, tables    |
| `--lm-text-md`   | 16 / 24     | Body content        |
| `--lm-text-lg`   | 18 / 26     | Section titles      |
| `--lm-text-xl`   | 20 / 28     | Page titles         |
| `--lm-text-2xl`  | 24 / 32     | Small display       |
| `--lm-text-3xl`  | 30 / 38     | Display             |
| `--lm-text-4xl`  | 38 / 46     | Hero                |
| `--lm-text-5xl`  | 48 / 56     | Marketing           |

Weights: 400, 500, 600, 700. Do not use weights below 400 in UI.

## 5. Space and density

Base unit: 4 px.

| Token           | Value |
| --------------- | ----- |
| `--lm-space-1`  | 4     |
| `--lm-space-2`  | 8     |
| `--lm-space-3`  | 12    |
| `--lm-space-4`  | 16    |
| `--lm-space-5`  | 20    |
| `--lm-space-6`  | 24    |
| `--lm-space-8`  | 32    |
| `--lm-space-10` | 40    |
| `--lm-space-12` | 48    |
| `--lm-space-16` | 64    |

Controls:

| Size | Height |
| ---- | ------ |
| `sm` | 32     |
| `md` | 40     |
| `lg` | 48     |

Layout: gutters `16 / 24 / 32`; content max `72rem`; sidebar `15rem`; reading width `40rem`.

## 6. Shape

| Token              | Value |
| ------------------ | ----- |
| `--lm-radius-sm`   | 6     |
| `--lm-radius-md`   | 10    |
| `--lm-radius-lg`   | 14    |
| `--lm-radius-full` | 999   |

- Borders: 1 px.
- Focus: 2 px ring with 2 px offset, using `--lm-color-focus`.
- Shadows:
  - `--lm-shadow-sm`: `0 1px 2px rgb(16 24 40 / 0.06)`
  - `--lm-shadow-md`: `0 8px 24px rgb(16 24 40 / 0.08)` in light; `0 16px 48px rgb(0 0 0 / 0.45)` in dark.

Glows and gradients belong to brand surfaces, not core components.

## 7. Motion

| Token                | Value                        |
| -------------------- | ---------------------------- |
| `--lm-duration-fast` | 120 ms                       |
| `--lm-duration-base` | 180 ms                       |
| `--lm-duration-slow` | 240 ms                       |
| `--lm-easing`        | `cubic-bezier(0.2, 0, 0, 1)` |

No springs in core. `prefers-reduced-motion` removes non-essential transitions.

## 8. Icons

- 24 × 24 grid.
- 1.5 px stroke, round caps and joins.
- Optical sizes: 16, 20, 24.
- `currentColor`; no filled and outlined duplicates in the core set.
- Directional icons mirror in RTL.

## 9. Layout

- Breakpoints: 700 and 1100.
- The app frame is a container; components use container queries.
- Mode tokens adjust density and gutters, not typography.
- See [responsive.md](./responsive.md).

## 10. Brand overrides

Anthracite (dark, cool):

```css
[data-lm-brand='anthracite'] {
  --lm-color-bg: #0b0d12;
  --lm-color-surface: #141821;
  --lm-color-accent: #7aa2ff;
  --lm-color-on-accent: #0b0d12;
  --lm-radius-md: 10px;
}
```

Ranchito (warm, light, editorial):

```css
[data-lm-brand='ranchito'] {
  --lm-color-bg: light-dark(#f6f1e7, #14100b);
  --lm-color-surface: light-dark(#fffdf8, #1c1710);
  --lm-color-text: light-dark(#2a2118, #f3ead9);
  --lm-color-accent: light-dark(#8a4b2a, #e0a878);
  --lm-font-display: 'Fraunces', Georgia, serif;
  --lm-radius-md: 12px;
}
```

Brand overrides must re-run the contrast checks.

## 11. Validation

- Contrast matrix above is the baseline.
- Test one Anthracite screen and one Ranchito screen with the same components.
- Capture light, dark, comfortable and compact densities.
- Test the three viewport modes and RTL.
- Re-check `forced-colors` and `prefers-contrast`.

## 12. Open items

- Confirm the exact accent hue against real Anthracite surfaces.
- Choose brand display fonts (Ranchito already uses Fraunces).
- Decide whether dark mode is the default for the docs site.
- Validate shadows on low-quality displays.
- Finalize the icon grid with the first 24 icons.
