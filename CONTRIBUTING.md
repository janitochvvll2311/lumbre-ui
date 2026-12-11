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
bun run dev          # playground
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
packages/components   Public components
packages/icons        Icon modules
packages/react        React wrappers
packages/vue          Vue wrappers
apps/docs             Documentation site
apps/playground       Development playground
docs                  Contracts and ADRs
```

## 5. Workflow

1. Open or pick an issue.
2. Create a branch from `main`.
3. Write the change, tests and docs.
4. Add a changeset for user-visible changes once release history starts (`1.0.0`); before that, skip it (see [versioning](./docs/versioning.md#4-changesets)).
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
- Add or update the playground story.
- Document public slots, parts, CSS variables and events.
- Add screenshots or a visual capture when the change is visual.

## 10. Definition of Done

Use the checklist in [docs/api-guidelines.md](./docs/api-guidelines.md#15-definition-of-done). A PR is not ready while any item is unchecked.

## 11. DCO and license

- All commits must be signed off: `git commit -s`.
- The project is licensed under MIT. See [LICENSE](./LICENSE).
- All commits must be signed off (DCO).
- By contributing, you confirm you have the right to submit the work.

## 12. Review and merge

- `main` protection is deferred until the repository is public.
- CI must be green: lint, typecheck, test, build and `bun pm pack`.
- One approval is required.
- PRs are squash-merged.
- Keep PRs small and focused.

## 13. Reporting security issues

Do not open a public issue. Follow [SECURITY.md](./SECURITY.md).

## 14. Conduct

Be respectful and specific. A Code of Conduct will be added before the public release.
