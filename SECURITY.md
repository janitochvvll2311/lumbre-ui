# Security policy

## Supported versions

The project is pre-1.0. Only the latest published minor receives security fixes.

| Version      | Supported |
| ------------ | --------- |
| Latest `0.x` | Yes       |
| Older `0.x`  | No        |

## Reporting a vulnerability

Do **not** open a public issue.

Use GitHub private vulnerability reporting:

1. Go to the repository's **Security** tab.
2. Choose **Report a vulnerability**.
3. Include affected versions, a reproduction, impact and any suggested fix.

If private reporting is unavailable, contact the maintainers through the repository before disclosing publicly.

## Response process

- Acknowledgement within 3 business days.
- Triage and severity assessment within 7 business days.
- Fix target: 90 days for high and critical issues, sooner when exploitation is likely.
- Coordinated disclosure after a fix is available.
- Credit in the advisory unless you prefer to remain anonymous.

## Scope

In scope:

- Components in `@lumbre-ui/*`.
- SSR and hydration behavior.
- Build and release tooling in this repository.
- Dependencies shipped in the published packages.

Out of scope:

- Vulnerabilities in applications built with Lumbre.
- Issues caused by unsupported browsers or missing polyfills.
- Reports that require modifying the user's own DOM or JavaScript context.

## Security properties

- No telemetry and no data collection.
- No `eval`, `new Function` or inline event handlers.
- CSP-friendly output; components do not inject scripts.
- Overlays use native top-layer elements.
- Dependencies are kept to a minimum: Lit, `@lit/localize`, `libphonenumber-js`, `urlpattern-polyfill` and generated original icons and flags.

Consumers are responsible for their own CSP. If SSR requires nonces for styles, document it in the integration.

## Dependencies

- New runtime dependencies require justification and review.
- `bun audit` runs in CI on every push and pull request.
- Dependabot keeps Bun workspaces and GitHub Actions up to date.
- GitHub Actions are pinned by SHA.
- Packaging uses `bun pm pack`; publishing uses npm CLI with GitHub Actions OIDC, trusted publishing and provenance. No long-lived npm token is stored in the repository.
- The npm registry organization requires 2FA.

## Safe harbor

We will not pursue legal action for good-faith security research that follows this policy and does not compromise user data or availability.
