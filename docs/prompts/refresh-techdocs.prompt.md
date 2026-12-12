# Refresh TechDocs

Owner: Engineering
Status: active
Last verified: 2026-12-04

Shortcut: **`Refresh TechDocs`**

## Behavior

1. `wf_techdocs_baseline` with `mode='dry_run'`, then `run` (CLI: `./.wavefoundry/bin/wf techdocs-baseline`); missing-only.
2. Author published pages within the audience and link boundaries.
3. Validate.

Alias: **Author TechDocs**. A read-only request runs `wf_techdocs_audit` and proposes edits without writing.

Full contract: `.wavefoundry/framework/seeds/178-refresh-techdocs.prompt.md`. Read it before acting.
