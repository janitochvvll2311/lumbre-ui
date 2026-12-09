# Release

Status: **normative for maintainers**.

All `@lumbre-ui/*` packages share one version and are published together in
lockstep.

## Preconditions

1. `main` is green in CI and clean.
2. The version in every `packages/*/package.json` matches.
3. `@lumbre-ui/react` points its `@lumbre-ui/components` peer dependency at that
   same version.
4. `bun install --frozen-lockfile`, `bun run build`, `bun run size-limit` and
   `bun run pack:check` pass locally.
5. `bun publish --recursive --dry-run --access public` lists all packages with
   the expected version.

## Publish

```bash
bun run build
bun publish --recursive --access public
```

The token lives in `/tools/lumbre-publish` outside the repository. Never commit
it or pass it on the command line.

After the upload, npm may answer `202` and take a few minutes to make a version
visible. A retry during that window returns `409 Cannot publish over previously
staged version`. Do **not** bump the version or republish while the first upload
is still processing: poll the public registry instead.

## Verify

```bash
for pkg in tokens core router components react; do
  curl -s "https://registry.npmjs.org/@lumbre-ui%2f$pkg" \
    | grep -o '"latest":"[^"]*"'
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
  @lumbre-ui/react@VERSION
```

## Tag

Create the annotated tag on the released commit and push it:

```bash
git tag -a vX.Y.Z -m "Lumbre UI X.Y.Z"
git push origin vX.Y.Z
```

## After the release

- Confirm `latest` points at the new version for every package.
- Keep `vX.Y.Z` linked from the release notes.
- Update `PLAN.md` and `README.md` when the supported version or status changes.

## Trusted publishing

The first public release (`0.1.0`) was uploaded with the scoped npm token while
the repository was private. Once trusted publishing is configured on npm for
`@lumbre-ui/*`, release from GitHub Actions with OIDC and provenance, and remove
the long-lived token from the local publishing shell.
