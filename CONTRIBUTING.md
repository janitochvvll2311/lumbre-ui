# Contributing to Lumbre UI

Thanks for helping. This project is a Lit-based web component library with a small, explicit public contract and a strong accessibility bar.

## 1. Before you start

- Read [PLAN.md](./PLAN.md), [docs/api-guidelines.md](./docs/api-guidelines.md) and [docs/accessibility.md](./docs/accessibility.md).
- For a new component, open an RFC issue first: use cases, API sketch, accessibility notes and alternatives.
- For a bug, include a minimal reproduction and the affected viewport mode.

## 2. Prerequisites

- Bun 1.4 or newer.
- A browser for local testing (Playwright installs the engines).

Bun is the only package manager. Do not commit `package-lock.json`, `yarn.lock` or `pnpm-lock.yaml`; the lockfile is `bun.lock`.

## 3. Setup

```bash
bun install
bun run dev          # unified site
bun run test         # unit tests
bun run test:browser # Chromium + Firefox + WebKit + axe
bun run build
bun run lint
bun run typecheck
```

## 4. Repository layout

```
packages/tokens       Design tokens
packages/core         Base element, controllers, utilities
packages/router       Client router with SSR support
packages/components   Public components, icons and flags
packages/react        React wrappers
packages/vue          Vue wrappers
apps/site             Documentation site with embedded playgrounds (GitHub Pages)
docs                  Contracts and ADRs
```

## 5. Workflow

1. Open or pick an issue.
2. Create a branch from `main`.
3. Write the change, tests and docs.
4. Changesets are not enabled yet; skip `.changeset` entries until post-`1.0.0` automation is enabled (see [versioning](./docs/versioning.md#4-changesets)).
5. Sign off your commits (DCO).
6. Open a PR with a short description and a test plan.

## 6. Commits

Use Conventional Commits in English:

```
feat(select): add sheet presentation for mobile
fix(dialog): restore focus after nested overlay
docs(api): clarify part naming
test(button): cover loading state
```

Allowed types: `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `build`, `ci`, `chore`.

## 7. Code standards

- TypeScript strict; no `any` unless justified.
- Lit 3; open shadow DOM.
- No `window` or `document` in constructors.
- No `window.innerWidth` or `@media` for component layout.
- Use tokens; no hardcoded colors or spacing.
- Public members documented with JSDoc; internal members marked `@internal`.
- No new runtime dependency without an ADR or an explicit approval.

## 8. Tests

Every component includes:

- unit tests for pure logic and controllers;
- browser tests for rendering, events, focus and keyboard;
- an axe check;
- an SSR smoke test;
- viewport tests in `desktop`, `tablet` and `mobile`;
- overlay tests in both presentations when applicable.

Run the full suite before opening the PR.

## 9. Documentation

- Update the component page, CEM and examples.
- Add or update the embedded docs playground section when applicable.
- Document public slots, parts, CSS variables and events.
- Add screenshots or a visual capture when the change is visual.

## 10. Definition of Done

Use the checklist in [docs/api-guidelines.md](./docs/api-guidelines.md#15-definition-of-done). A PR is not ready while any item is unchecked.

## 11. DCO and license

- All commits must be signed off: `git commit -s` (DCO).
- The project is licensed under MIT. See [LICENSE](./LICENSE).
- By contributing, you confirm you have the right to submit the work.

## 12. Review and merge

- `main` is protected: the `ci` check must be green, history is linear and force pushes or deletions are blocked.
- CI runs lint, typecheck, unit and browser tests, build, `check:*`, size budgets, the clean npm consumer check (`test:packages`) and `bun pm pack`.
- Maintainers review and squash-merge PRs.
- Keep PRs small and focused.

## 13. Reporting security issues

Do not open a public issue. Follow [SECURITY.md](./SECURITY.md).

## 14. Conduct

Be respectful and specific. Follow the [Code of Conduct](./CODE_OF_CONDUCT.md).
