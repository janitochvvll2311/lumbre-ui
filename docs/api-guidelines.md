# API guidelines

Status: **normative**. Every `@lumbre-ui/*` component follows this contract. If a component needs an exception, it must be documented in the component page and approved as an ADR.

## 1. Public API contract

| Surface                                     | Public | Notes                                       |
| ------------------------------------------- | ------ | ------------------------------------------- |
| Attributes                                  | Yes    | Documented in the Custom Elements Manifest  |
| Properties                                  | Yes    | camelCase, typed                            |
| Events                                      | Yes    | `lm-*`, documented `detail`                 |
| Slots                                       | Yes    | Named slots are stable                      |
| `::part()` names                            | Yes    | Stable across presentations                 |
| CSS custom properties                       | Yes    | Documented component tokens                 |
| Custom states                               | Yes    | `:state(name)` when documented              |
| Exported TypeScript types                   | Yes    | Only from a package entry point             |
| Shadow DOM structure                        | No     | Private                                     |
| Internal classes and `data-lm-*` attributes | No     | Private                                     |
| Controllers and utilities                   | No     | Private unless exported from an entry point |

**Rule:** if it is not documented, it is not public, even if it works.

## 2. Naming

- **Elements:** `lm-` plus an HTML-aligned noun in kebab-case. No abbreviations: `lm-text-field`, `lm-checkbox`, `lm-radio-group`.
- **Attributes:** kebab-case (`help-text`, `close-on-select`).
- **Properties:** camelCase (`helpText`, `closeOnSelect`).
- **Events:** `lm-` plus the action (`lm-change`, `lm-input`, `lm-open`, `lm-close`).
- **Slots and parts:** kebab-case (`icon-start`, `help-text`, `base`, `control`).
- **CSS custom properties:** `--lm-{category}-{role}-{state}`, for example `--lm-color-text-muted`, `--lm-space-3`, `--lm-button-bg-hover`.
- **Custom states:** `:state(invalid)`, `:state(open)`, documented when public.

## 3. Variation axes

Components use three shared axes:

| Axis      | Values                                               | Purpose          |
| --------- | ---------------------------------------------------- | ---------------- |
| `variant` | `solid`, `outline`, `ghost`, `plain`                 | Visual structure |
| `tone`    | `neutral`, `primary`, `success`, `warning`, `danger` | Semantic intent  |
| `size`    | `sm`, `md`, `lg`                                     | Density          |

- No `appearance` axis: it overlaps with `variant`.
- A component may document a narrower set of values, but must not invent a fourth global axis.
- No boolean explosion: do not add `primary`, `danger` or `outline` as separate props.

## 4. Properties and attributes

- Boolean attributes are presence-based.
- Set `reflect: true` only when CSS or DOM observation needs it.
- The attribute is the initial value; the property is the live state.
- Complex values (objects, arrays, templates) are properties, not attributes.
- No global mutable configuration. Theming is CSS; localization is a configured helper.
- No `mobile`, `isMobile` or `viewport` props. Responsive behavior is derived from context.

## 5. State model

Lumbre uses **uncontrolled state with events**:

1. The component owns `value`, `open` or `selected`.
2. It reflects the state in the corresponding property.
3. It emits `lm-input`, `lm-change`, `lm-open` or `lm-close`.
4. The consumer may overwrite the property at any time; the component normalizes it.
5. There is no `controlled` flag.

Form reset restores the initial value. Programmatic updates do not emit user events.

## 6. Events

- Names are prefixed with `lm-`.
- User-driven events bubble and are composed.
- `detail` is a typed, documented object.
- Events are cancelable only when the action can be prevented; document it.
- **Composable behaviors use pure events.** A behavior that needs more than one
  component to work (close, detach, move, split, dock) is reported with a plain,
  non-cancelable `lm-*` event. The emitting component never implements the
  action; a parent, controller or application composes it optionally.
- Cancelable events are reserved for self-contained state changes or lifecycle
  guards where the same component owns the action, such as
  `lm-panel-collapse-request` or `lm-before-close`.
- `lm-open` may include `detail.presentation` (`popover` or `sheet`).
- Do not emit events for internal state changes that the consumer did not cause.

## 7. Slots and parts

- The default slot carries the primary content.
- Named slots use kebab-case and have documented fallbacks when sensible.
- Part names are stable across presentations: `trigger`, `surface`, `listbox`, `option`, `backdrop`, `header`, `search`, `footer`.
- A part must not expose internal implementation details that prevent refactoring.
- Slots and parts are documented in the component page and the CEM.

## 8. Composition

- Props for state and configuration; slots for content.
- `label` and `help-text` accept a text prop and a slot. If both exist, the slot wins.
- Never infer state from slotted content. A `select` reads `value`, not the text of its children.
- Compose primitives (`lm-icon`, `lm-badge`) as children instead of adding one prop per icon.
- Compound components: the parent orchestrates direct children, assigns roles and manages focus. The child exposes `selected`, `disabled` and `value`.
- `@lit/context` is an internal optimization, never a public contract.

## 9. Forms

- `static formAssociated = true` and `ElementInternals`.
- No hidden inputs or `name` hacks.
- Implement `formResetCallback`, `formStateRestoreCallback` and `formDisabledCallback`.
- Validation uses `setValidity`, `:state(invalid)` and accessible error messages.
- The field API (`FormFieldController`, `renderFormField`; `LumbreFormControl` planned) will own label, help and error wiring for custom controls.

## 10. CSS and theming

- Open shadow DOM.
- Styles only through semantic tokens. No hardcoded colors.
- Customization through documented custom properties and `::part()`.
- Cascade layers: `lm.reset`, `lm.tokens`, `lm.base`, `lm.components`, `lm.utilities`.
- Component tokens fall back to semantic tokens.
- See [theming.md](./theming.md).

## 11. Responsive and presentation

- The component reads the inherited `data-viewport` through `ViewportController`.
- Internal layout uses container queries, not `@media` or `window.innerWidth`.
- Overlay controls accept `presentation="auto|popover|sheet"`.
- `lm-dialog` accepts `layout="dialog|task|fullscreen|sheet"`.
- The public contract is identical across presentations.
- See [responsive.md](./responsive.md).

## 12. Accessibility

Every component meets the rules in [accessibility.md](./accessibility.md): keyboard support, focus management, ARIA, contrast, reduced motion and RTL.

## 13. Documentation and the CEM

- The Custom Elements Manifest is generated on every build.
- Public members are documented with JSDoc; internal members use `@internal`.
- Each component page includes: purpose, examples, API table, slots, parts, CSS variables, events, keyboard and a11y notes.
- Components carry a status: `experimental`, `beta`, `stable` or `deprecated`.

## 14. Deprecation

- Use `@deprecated` in JSDoc and document the replacement.
- Keep the old API for at least one minor and 90 days.
- Emit a development-only warning when feasible.
- A breaking change follows [versioning.md](./versioning.md).

## 15. Automatic interaction timing

- Automatic interactions triggered by continuous input need a **50 ms quiet
  period** before they act. Continuous input includes dragging, moving the
  pointer, hovering or scrolling.
- Discrete actions such as a click, a key press or an explicit command do not
  need the delay.
- The delay prevents a gesture used for repositioning from committing an
  automatic action. For example, dragging a floating window over a panel zone
  only shows the dock or split preview after the window has stayed still for
  50 ms, and only then can releasing dock it. Dragging a panel tab over a zone
  content area uses the same 50 ms dwell before showing a split.
- Timers are cancelled as soon as the continuous input moves again.

## 16. Definition of Done

A component is done when:

- [ ] Public API is documented in the CEM.
- [ ] Variants, sizes and states are implemented, including disabled, invalid and loading.
- [ ] Keyboard, ARIA, focus and `forced-colors` are verified.
- [ ] axe reports zero violations.
- [ ] Unit, browser and SSR tests pass; critical paths have 100 % coverage.
- [ ] Visual states have a capture.
- [ ] RTL, `prefers-reduced-motion` and both locales are checked.
- [ ] Responsive behavior is tested in the three viewport modes and a narrow container.
- [ ] Overlay components are tested in both presentations.
- [ ] Docs page with default preview, examples and the embedded playground zone exist.
- [ ] Size budget is present; a changeset is present once changeset enforcement is enabled after `1.0.0`.
- [ ] The console is clean.
