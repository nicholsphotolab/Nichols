# Upgrade Wavefoundry

Owner: Engineering
Status: active
Last verified: 2026-12-04

Shortcut: **`Upgrade Wavefoundry`**

## Behavior

Use `./.wavefoundry/bin/wf upgrade --detect-zip` or `--list-zips` and let the upgrade runner adopt the pack. Keep inventory subagents read-only, present a file-level plan before broad edits, update canonical docs in place, and do not commit unless asked.

## Verification checklist

Follow **Wave framework pack upgrade verification** in `docs/contributing/build-and-verification.md`: `wf_garden_docs`, then `wf_validate_docs`.

Full contract: `.wavefoundry/framework/seeds/160-upgrade-wavefoundry.prompt.md`. Read it before acting.

<!-- wavefoundry:review-policy-upgrade:begin -->
## Versioned review-policy and bridge recovery

Upgrade maps legacy review enablement to the current default: enabled projects become
`enabled=true, delivery_mode=targeted`; disabled projects become
`enabled=false, delivery_mode=disabled`. The structured upgrade result reports the
selected delivery mode. Every non-closed declared wave is marked for re-Prepare when
the migration changes the policy (a no-op migration marks nothing); closed wave
Markdown and ledgers remain immutable. After the upgrade reload—or a
restart when `runner_stale` or cutover requires one—check from a fresh turn. If the
catalog remains stale, reconnect MCP, then restart as the final fallback. Once current,
use `wf_list_waves` for compact wave metrics and `memory_brief` for the active-memory
budget, any consolidation candidates and the `revalidation` counts. Recommend the
public **Review memories** shortcut (alias **Memory review**) when `memory_brief`
reports `curation_required=true`, returns consolidation candidates, reports
`revalidation.target_unresolved` or `revalidation.target_churn` above zero, or
reports `revalidation.churn_available=false`; state those counts in the
recommendation. Upgrade never auto-curates or
purges memory.

Every upgrade also reconciles shortcut discovery merge-safely: ensure the canonical
**Review memories** entry exists in `AGENTS.md` and `docs/prompts/index.md`, and ensure
`docs/prompts/prompt-surface-manifest.json` contains exactly the canonical shortcut
`Review memories` for `docs/prompts/memory-review.prompt.md` (the alias stays in the
human-readable surfaces). Preserve project-authored additions and prose outside the
framework-owned regions; never replace an entire discovery surface to add this entry. While
`.wavefoundry/upgrade-in-progress.json` exists, lifecycle, review-evidence,
context-efficiency, memory, docs, and index publication is blocked until the owning
upgrade continuation completes; memory curation has no checkpoint exemption.

Feature packs carry integer `upgrade_protocol_version` and
`minimum_runner_protocol`. `upgrade_protocol_invalid` means the pack is missing,
malformed, import-incomplete, or incompatible and is refused before extraction.
`bridge_release_required` means the installed protocol-1 runner must not extract the
feature. Use the same single matching `wavefoundry-<version>.zip` release package.
The agent stops the dashboard, disconnects/stops every Wavefoundry MCP server for
the repository, and leaves the current host session idle; it then runs the exact
`command_argv` through its ordinary non-MCP shell. No operator-entered terminal
command is required. The package records that confirmation, verifies both embedded
archives, swaps only
`.wavefoundry/framework/`, and immediately executes the hash-bound feature hop.
Fully restart every attached host and follow the package's structured recovery result;
retry or resume any retained failed phase until the checkpoint reaches terminal cleanup.
An already-loaded protocol-1 MCP wrapper predates the current response cap and cannot
be changed by the incoming pack. Its compact bridge JSON is emitted last; if the host
rejects or truncates that one legacy response, the agent uses its ordinary shell to
detect and execute the single installed package after Wavefoundry services stop. The
operator still does not copy or type a terminal command.
<!-- wavefoundry:review-policy-upgrade:end -->
