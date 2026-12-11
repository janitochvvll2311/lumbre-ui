# Third-party notices

Lumbre UI does not bundle the following packages into the published `@lumbre-ui/*` tarballs. They are installed by the consumer or used as build-time dependencies.

## Runtime dependencies

### Lit

- License: BSD-3-Clause
- Copyright: Google LLC
- Source: https://github.com/lit/lit

### @lit/localize

- License: BSD-3-Clause
- Copyright: Google LLC
- Source: https://github.com/lit/lit/tree/main/packages/localize

## Bundled artwork

The icon set shipped with `@lumbre-ui/components` is original artwork authored for Lumbre UI. Its source files live in the repository under `packages/components/scripts/icons/` and are generated into the package by `bun run build:icons`.

## Planned dependencies

These are not distributed yet. Update this file and the package tarballs before they are bundled.

- **@floating-ui/dom** — MIT — overlay positioning fallback.
