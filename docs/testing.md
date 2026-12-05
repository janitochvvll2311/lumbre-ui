# Testing

Status: **normative**. Unit tests run in happy-dom; browser tests run in real
Chromium through Vitest Browser Mode and Playwright.

## Test utilities

Shared helpers live in `test-utils/` and are imported through the `@test-utils/*`
alias. They are not published with the packages.

### axe

```ts
import { expectAxeClean } from '@test-utils/axe';

await expectAxeClean();
```

Runs axe against `document.body` (or a container) and fails with the formatted
violations.

### Viewport

```ts
import { resetViewport, setViewport } from '@test-utils/viewport';

setViewport('mobile'); // pins the documented data-viewport contract
// ...
resetViewport();
```

`setViewport(null)` is equivalent to `resetViewport()`. Browser tests must reset
the mode in `afterEach` so the inherited viewport contract does not leak between
tests.

## Conventions

- Unit tests cover controllers, geometry and pure helpers; browser tests cover
  layout, focus, keyboard, axe and adaptive presentation.
- Reset `document.body`, the color theme and the forced viewport after each test.
  `resetViewport()` clears both `data-viewport` and `data-viewport-mode`.
- Prefer the documented `data-viewport` contract over resizing the window.
- Cover the three viewport modes when a component changes layout or
  presentation; use a narrow container when testing container queries.
- Do not assert on screenshots or implementation DOM unless the test is about
  that contract.

## Commands

```bash
bun run test          # unit
bun run test:browser  # Chromium + axe
bun run typecheck
bun run lint
```
