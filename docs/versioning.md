# Versioning and releases

Status: **normative**. All packages move together.

## 1. Packages

`@lumbre-ui/tokens`, `@lumbre-ui/core`, `@lumbre-ui/components`, `@lumbre-ui/icons` and `@lumbre-ui/react` share a single version. A change in one package bumps all of them.

Why: the packages are tightly coupled, and independent versions create a compatibility matrix the team cannot maintain.

## 2. SemVer

- Before `1.0`: breaking changes may ship in a minor, always documented with a migration note.
- From `1.0`: breaking changes only in a major.
- Additive changes are minor.
- Fixes are patch.

## 3. What is public

The public surface is defined in [api-guidelines.md](./api-guidelines.md):

- attributes, properties, events, slots and `::part` names;
- CSS custom properties and custom states that are documented;
- exported TypeScript types;
- documented behavior.

Changes to these surfaces follow SemVer. Internal DOM, classes, controllers and undocumented utilities do not.

## 4. Changesets

- Every PR with a user-visible change includes a changeset.
- Types: `patch`, `minor`, `major`.
- The changeset describes the user impact, not the implementation.
- CI fails when a public change has no changeset.

```bash
bunx changeset
```

## 5. Release flow

1. Merge the PR into `main`.
2. Changesets opens or updates the release PR.
3. CI runs lint, typecheck, test, build and `bun pm pack`.
4. Merge the release PR.
5. `bun publish --recursive` publishes the packages and `changeset tag` creates the `vX.Y.Z` tag.
6. Docs are deployed from the tag.

Bun resolves `workspace:*` during publish. Changesets does not always do it, so the version step runs `changeset version && bun update` before publishing:

```json
{
  "scripts": {
    "version-packages": "changeset version && bun update",
    "publish-packages": "bun publish --recursive",
    "release": "bun run build && bun run publish-packages && changeset tag"
  }
}
```

Releases are on demand, not on a fixed calendar.

## 6. Channels

| Tag | Purpose |
|---|---|
| `latest` | Stable releases |
| `next` | Pre-releases and release candidates |

A pre-release is published only when a component needs external validation.

## 7. Deprecation

- Mark with `@deprecated` and document the replacement.
- Keep the API for at least one minor and 90 days.
- Add a development-only warning when feasible.
- Remove only in a major after `1.0`; before `1.0`, in a documented minor.

## 8. Breaking changes

A breaking change requires:

1. An ADR or a documented decision.
2. A migration guide.
3. A `major` changeset after `1.0`.
4. A codemod when the change is mechanical.
5. A note in the release post.

## 9. Documentation versions

- Docs are versioned from `1.0`.
- The latest version is the default.
- Older versions remain available for the supported window.
- Migration guides are permanent.

## 10. Support

- Only the latest minor receives fixes.
- Security fixes may be backported to the previous minor during the deprecation window.
- Unsupported versions are not patched.

## 11. Publishing

- npm registry organization: `@lumbre-ui`.
- Publish with `bun publish --recursive`.
- Authentication: a granular access token in `NPM_CONFIG_TOKEN`, stored as a CI secret.
- 2FA required for the npm organization.
- GitHub Actions are pinned by SHA.
- `bun.lock` is committed.

**Provenance caveat:** `bun publish` does not support npm OIDC trusted publishing or provenance as of Bun 1.4.x. Two options:

1. Publish with `bun publish` and a token, without provenance.
2. Use npm CLI 11.5.1+ only for the publish step to keep OIDC and provenance; Bun still builds and tests.

The decision is tracked as an open item in the plan.

## 12. Hotfixes

- Branch from the release tag only when `main` cannot ship the fix.
- Open a PR, run the full CI and publish a patch.
- Merge the fix back into `main`.
