# Versioning and releases

Status: **normative**. All packages move together.

## 1. Packages

`@lumbre-ui/tokens`, `@lumbre-ui/core`, `@lumbre-ui/components`, `@lumbre-ui/icons`, `@lumbre-ui/react` and `@lumbre-ui/vue` share a single version. A change in one package bumps all of them.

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

Current policy: **changesets and generated changelogs are deferred until `1.0.0`**. Before that, PRs do not add `.changeset` entries; the version is bumped manually in lockstep for each published `0.x` release and the API may change without a migration note. `.changeset` keeps only its configuration until `1.0.0`.

From `1.0.0` onward:

- Every PR with a user-visible change includes a changeset.
- Types: `patch`, `minor`, `major`.
- The changeset describes the user impact, not the implementation.
- CI fails when a public change has no changeset.

```bash
bunx changeset
```

## 5. Release flow

The flow is documented in [release.md](./release.md):

1. Merge the PR into `main` and wait for green CI.
2. Bump every workspace in lockstep and align the React and Vue peer dependencies.
3. Run the **Release** workflow from `main`, optionally with `dry_run`.
4. The workflow builds, tests, packs and publishes with npm OIDC and
   provenance, then verifies the registry.
5. Install the published packages in a clean directory.
6. Create and push the `vX.Y.Z` tag.

From `1.0.0` onward Changesets will also generate the version bump and changelog.
The equivalent local scripts are:

```json
{
  "scripts": {
    "version-packages": "changeset version && bun update",
    "pack-packages": "for dir in packages/*; do (cd \"$dir\" && bun pm pack --destination ../../.pack); done",
    "publish-packages": "for tgz in .pack/*.tgz; do npm publish \"$tgz\" --provenance --access public; done",
    "release": "bun run build && bun run pack-packages && bun run publish-packages && changeset tag"
  }
}
```

`bun pm pack` is the step that replaces `workspace:*` with the real version; npm CLI is only the publishing client.

Releases are on demand, not on a fixed calendar.

## 6. Channels

| Tag      | Purpose                             |
| -------- | ----------------------------------- |
| `latest` | Stable releases                     |
| `next`   | Pre-releases and release candidates |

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
- Bun builds, tests and packs; npm CLI 11.5.1+ publishes.
- Authentication: OIDC trusted publishing from GitHub Actions. No long-lived token in the repository.
- 2FA is required for the npm organization.
- GitHub Actions are pinned by SHA.
- `bun.lock` is committed.

**Bun and provenance:** `bun publish` does not support npm OIDC or provenance as of Bun 1.4.x. The release job therefore packs with `bun pm pack` and publishes the tarballs with npm CLI. This keeps Bun as the package manager and the toolchain, while npm CLI is only the publishing client.

**Private repository limitation:** npm only generates provenance from public repositories. While this repository is private, publish with `bun publish --recursive` and a scoped token (or `npm publish --no-provenance`); enable OIDC and provenance when the repository becomes public. `bun publish --recursive` resolves `workspace:*` and skips private or already-published packages.

## 12. Hotfixes

- Branch from the release tag only when `main` cannot ship the fix.
- Open a PR, run the full CI and publish a patch.
- Merge the fix back into `main`.
