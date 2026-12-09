# Accessibility

Status: **normative**. Accessibility is a release requirement, not a follow-up task.

## 1. Target

- **WCAG 2.2 level AA.**
- Zero axe violations in every tested state.
- Full keyboard operation for every interactive component.
- Visible focus at all times.
- Support for `prefers-reduced-motion`, `prefers-contrast` and `forced-colors`.
- RTL from day one.

## 2. Keyboard model

Global conventions:

| Key                  | Behavior                                                          |
| -------------------- | ----------------------------------------------------------------- |
| `Tab` / `Shift+Tab`  | Move focus; never trap it outside a modal                         |
| `Enter`              | Activate the focused control; in forms, submit                    |
| `Space`              | Activate buttons, toggle checkboxes and switches                  |
| `Escape`             | Close the innermost overlay or cancel the current action          |
| Arrow keys           | Move within a composite widget (listbox, tabs, menu, radio group) |
| `Home` / `End`       | First / last item in a composite widget                           |
| Printable characters | Typeahead in listboxes, selects and menus                         |

Component patterns:

- **Select / combobox:** arrows move the active option, `Enter` selects, `Escape` closes, typeahead jumps to a match.
- **Tabs:** arrows move between tabs, `Home`/`End` go to the edges, only the active tab is in the tab order.
- **Menu:** arrows navigate, `Escape` closes and returns focus to the trigger.
- **Dialog:** focus is trapped; `Escape` closes unless prevented; focus returns to the trigger.
- **Switch / checkbox:** `Space` toggles.
- **Slider:** arrows adjust by one step, `Page Up`/`Page Down` by a larger step, `Home`/`End` go to the limits.

## 3. Focus management

- Never remove the focus indicator. Use a visible, high-contrast ring.
- Modal overlays trap focus and make the rest of the document inert.
- On open, move focus to the most useful target: the dialog, the search field or the selected option.
- On close, restore focus to the element that opened the overlay.
- Use roving `tabindex` for composite widgets, or `aria-activedescendant` when focus stays on the trigger.
- Do not move focus on hover.

## 4. ARIA principles

- Prefer native elements and roles.
- Do not add a role that duplicates native semantics.
- Add `aria-*` only when the native element cannot express the state.
- Every interactive control has an accessible name.
- Icon-only buttons require `aria-label`.
- Decorative icons are `aria-hidden="true"`; informative icons have a label.
- Do not use `aria-modal` on non-modal popovers.

## 5. Forms

- Every field has a visible label, or an accessible name when the design hides it.
- Help text and errors are connected with `aria-describedby`.
- Invalid fields set `aria-invalid="true"` and expose the message.
- Validation messages are announced politely, without stealing focus.
- Required fields are programmatically required, not only marked with an asterisk.
- Do not rely on color alone to communicate errors.

## 6. Overlays

- Popovers: no modal semantics, light dismiss, focus returns to the trigger.
- Sheets and dialogs: `aria-modal="true"`, focus trap, backdrop, scroll lock and Escape.
- A sheet over a dialog restores focus to the select trigger inside the dialog, not to the page.
- Toasts use a polite live region; errors may use assertive.
- Tooltips are not focusable and do not contain interactive content. On touch, use a popover instead.

## 7. Color, contrast and motion

- Text: at least 4.5:1 against its background.
- Non-text UI and focus indicators: at least 3:1.
- Do not use color as the only signal.
- `forced-colors` mode uses system colors and keeps boundaries visible.
- `prefers-reduced-motion` removes non-essential animation and keeps state changes instant.
- `prefers-contrast` increases borders and text contrast.

## 8. RTL

- Use logical properties (`margin-inline`, `padding-inline`, `inset-inline`).
- Mirror directional icons (chevrons, arrows) and not symmetric ones.
- Preserve reading order in the DOM; do not reorder with CSS.
- Test scroll containers and tablists in RTL.

## 9. Touch and small screens

- Minimum target size: 44 × 44 CSS pixels.
- Sheets respect `env(safe-area-inset-*)` and `100dvh`.
- Do not rely on hover for essential information.
- The virtual keyboard must not cover the active field or the primary action.

## 10. Testing

Automated:

- axe-core in every browser test.
- Keyboard tests for every interactive component.
- Visual captures of focus, disabled, invalid and open states.
- `forced-colors` and reduced-motion emulation in Playwright.

Manual, before `1.0`:

- NVDA + Firefox or Chrome.
- VoiceOver + Safari.
- TalkBack + Chrome on Android.
- Keyboard-only pass on every component page.
- Zoom to 200 % and 400 % without loss of content.

## 11. Definition of Done

- [ ] Keyboard and focus behavior documented.
- [ ] Accessible name, role and states verified.
- [ ] axe clean in all states.
- [ ] Contrast checked in light, dark and high contrast.
- [ ] RTL verified.
- [ ] Reduced motion verified.
- [ ] Manual screen-reader check for overlays and forms.
- [ ] Accessibility notes published with the component.
