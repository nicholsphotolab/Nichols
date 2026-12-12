# Build and Verification

Owner: Engineering
Status: active
Last verified: 2026-12-04

## Verification

- `npm run typecheck`
- `npm test`
- `npm run lint`
- `npm run build` writes `out/`. Do not run it while a dev server is running.
- Check UI changes visually and by keyboard.

CI (`.github/workflows/deploy.yml`) builds and deploys on push to `main`; it does not run tests or lint.

## Docs gate

With MCP: `wf_garden_docs`, then `wf_validate_docs`. Without: `./.wavefoundry/bin/wf docs-gardener && ./.wavefoundry/bin/wf docs-lint`.

## Git commits

Commits are operator-owned. Agents do not run `git commit` unless the operator explicitly asks in the current request. Broad implementation approval is not commit approval. Present the exact commit scope before finalizing.

## Wave framework pack upgrade verification

1. Place `wavefoundry-MAJOR.MINOR.PATCH.<build>.zip` at the repository root, `~/.wavefoundry/` or `~/.wavefoundry/dist/` and run **Upgrade Wavefoundry**, or copy it into `.wavefoundry/framework/` first. Other names or locations are not picked up.
2. Run the docs gate above.
3. Review the diff of the pack, host hooks, `docs/prompts/` and manifests before committing.

Details: `docs/prompts/upgrade-wavefoundry.prompt.md` and `.wavefoundry/framework/seeds/160-upgrade-wavefoundry.prompt.md`. Product build gates are not needed for pack-only changes.

<!-- wavefoundry:review-policy:begin -->
## Review-policy release baseline

Release verification consumes the current review policy and preserves the
documented protocol bridge boundary.
<!-- wavefoundry:review-policy:end -->
