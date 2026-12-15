# Release

Status: **normative for maintainers**.

All `@lumbre-ui/*` packages share one version and are published together in
lockstep. Releases run from GitHub Actions with npm trusted publishing (OIDC)
and provenance; no long-lived npm token is stored in the repository.

## Preconditions

1. `main` is green in CI and clean.
2. The version in every `packages/*/package.json` matches.
3. `@lumbre-ui/react` and `@lumbre-ui/vue` point their `@lumbre-ui/components`
   peer dependency at that same version.
4. Trusted publishing is configured once for every package:
   `tokens`, `core`, `router`, `components`, `react` and `vue`.

The repository and workflow are `lumbre-ui/lumbre-ui` and `release.yml`.

## Trusted publishing setup

Run this once as an npm owner with 2FA enabled. The command opens a browser to
complete the 2FA challenge; it does not work with a 2FA-bypass token.

Trust relationships are tied to the repository owner. After transferring the
repository, rerun this command for every package so the publisher points at
`lumbre-ui/lumbre-ui`.

Trusted publishing requires the package to exist in the registry. If a package
has never been published, publish its first version once with an npm owner
token, then run the command above for it.

### First publish of a new package

npm holds the first publish of a new public package for an automated review and
creates a public placeholder, `0.0.0-stage` ("Temporary package placeholder for
staged publishing"), while the real version is pending. Until the review ends
(usually minutes, occasionally hours):

- `npm view <pkg>@<version>` returns `E404`, and `dist-tags.latest` points at
  the placeholder;
- publishing the same version again fails with
  `E409 Cannot publish over previously staged version "<version>"`;
- `npm stage list` is empty, so there is no stage to approve or reject.

The 409 means npm already has the version: wait, do not bump it. Poll
`https://registry.npmjs.org/<pkg>/<version>` until it returns 200, confirm that
`latest` moved to the real version, then deprecate the placeholder:

```bash
npm view "@lumbre-ui/<pkg>" dist-tags.latest
npm deprecate "@lumbre-ui/<pkg>@0.0.0-stage" \
  "Placeholder version; use <version> or later."
```

All six packages exist in the registry since `0.1.1`, so this only applies to a
package added later.

```bash
for pkg in tokens core router components react vue; do
  npm trust github "@lumbre-ui/$pkg" \
    --repo lumbre-ui/lumbre-ui \
    --file release.yml \
    --allow-publish \
    --yes
  sleep 2
done
```

Verify the relationships:

```bash
for pkg in tokens core router components react vue; do
  npm trust list "@lumbre-ui/$pkg"
done
```

A new trusted publisher must complete its first successful publish within two
days or it expires. Do not configure it long before a release.

## Publish from GitHub Actions

1. Open **Actions → Release → Run workflow** on `main`.
2. Enter the version that matches every `package.json`.
3. Keep the `latest` dist-tag unless publishing a pre-release.
4. Optionally run with `dry_run` first; it builds, tests and packs without
   uploading.

The workflow:

- verifies it runs from `main` and that all versions match;
- runs lint, typecheck, unit and browser tests, build, the `check:*` drift
  checks, the size budget and the clean npm consumer check (`test:packages`);
- packs in dependency order with `bun pm pack`;
- publishes each tarball with `npm publish --provenance` using OIDC;
- checks that `latest` (or the chosen tag) points at the released version.

## Verify

The workflow verifies the registry at the end. To check manually:

```bash
for pkg in tokens core router components react vue; do
  npm view "@lumbre-ui/$pkg" version
done
```

Then install the published packages in a temporary directory:

```bash
mkdir -p /tmp/lumbre-release-check && cd /tmp/lumbre-release-check
printf '{"name":"release-check","private":true,"type":"module"}' > package.json
bun add \
  @lumbre-ui/tokens@VERSION \
  @lumbre-ui/core@VERSION \
  @lumbre-ui/router@VERSION \
  @lumbre-ui/components@VERSION \
  @lumbre-ui/react@VERSION \
  @lumbre-ui/vue@VERSION
```

## Tag

After the workflow is green, create the annotated tag on the released commit:

```bash
git tag -a vX.Y.Z -m "Lumbre UI X.Y.Z"
git push origin vX.Y.Z
```

## Release history

`0.1.0` was published manually with the scoped npm token while the repository
was private. `0.1.1` was the first release from the OIDC workflow: `tokens`,
`core`, `router`, `components` and `react` were published with provenance and
the SLSA attestations were verified in the registry. `@lumbre-ui/vue` completed
its first manual `0.1.1` publish and trusted-publisher setup after that, so all
six packages are now published in lockstep at `0.1.1` with OIDC.

The manual token path is retired. Do not add the token to CI and do not use it
for new releases.
