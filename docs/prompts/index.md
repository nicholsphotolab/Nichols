# Prompt Catalog

Owner: Engineering
Status: active
Last verified: 2026-12-04

Seed-derived, repo-adaptive, wave-aware, memory-aware and persona-aware.

## Public Commands

| Shortcut | Doc |
| --- | --- |
| Add spec to wave | `docs/prompts/add-spec-to-wave.prompt.md` |
| Author behavior contract | `docs/prompts/author-behavior-contract.prompt.md` |
| Close spec | `docs/prompts/close-spec.prompt.md` |
| Close wave | `docs/prompts/close-wave.prompt.md` |
| Create wave | `docs/prompts/create-wave.prompt.md` |
| Envision project | `docs/prompts/envision-project.prompt.md` |
| Evaluate decision | `docs/prompts/evaluate-decision.prompt.md` |
| Explain | `docs/prompts/explain.prompt.md` |
| Implement spec | `docs/prompts/implement-spec.prompt.md` |
| Implement wave | `docs/prompts/implement-wave.prompt.md` |
| Install Wavefoundry | `docs/prompts/install-wavefoundry.prompt.md` |
| Review memories | `docs/prompts/memory-review.prompt.md` |
| Pause wave | `docs/prompts/pause-wave.prompt.md` |
| Plan arc | `docs/prompts/plan-arc.prompt.md` |
| Plan spec | `docs/prompts/plan-spec.prompt.md` |
| Prepare wave | `docs/prompts/prepare-wave.prompt.md` |
| Refresh TechDocs | `docs/prompts/refresh-techdocs.prompt.md` |
| Remove spec from wave | `docs/prompts/remove-spec-from-wave.prompt.md` |
| Restart dashboard | `docs/prompts/restart-dashboard.prompt.md` |
| Review plan | `docs/prompts/review-plan.prompt.md` |
| Review wave | `docs/prompts/review-wave.prompt.md` |
| Start dashboard | `docs/prompts/start-dashboard.prompt.md` |
| Stop dashboard | `docs/prompts/stop-dashboard.prompt.md` |
| Upgrade Wavefoundry | `docs/prompts/upgrade-wavefoundry.prompt.md` |
| Council review (aliases Run council, Wave Council review) | `docs/prompts/council-review.prompt.md` |
| Archetype Council | `docs/prompts/archetype-council.prompt.md` |
| Guru | `docs/agents/guru.md` |

Aliases: **Ready wave** (Prepare wave), **Memory review** (Review memories), **Author TechDocs** (Refresh TechDocs), **Plan initiative** (Plan arc), **Ask codebase** (Guru, via `code_ask`).

## Routing everyday requests

Pick the workflow from the requested action, artifact, context and stopping point. A definition-only feature request starts a draft in Plan spec; a later engineering request completes the same draft. Questions about behavior today get an evidence-based explanation. Review plan challenges a plan, Prepare wave checks readiness, Review wave verifies delivery. Ask one focused question when targets would lead to different actions. Planning grants planning authority only.

## Operating Rules

Authoritative run contract: `.wavefoundry/framework/seeds/020-run-contract.prompt.md`.

- Triage by risk and blast radius; lightweight means compact output within the applicable gates, not skipping them.
- Detect and follow existing patterns; get approval before deviating.
- State assumptions; prefer the smallest correct change.
- Read `.wavefoundry/framework/docs/writing-guide.md` when writing prose; lead with the result.
- Git commits are operator-owned.

## Usage Notes

- In Claude Code and Codex, core lifecycle commands are also `wf-` skills pointing at these prompts.
- Design extraction has no separate shortcut.

## References

`docs/prompts/prompt-surface-manifest.json`, `docs/agents/session-handoff.md`, `docs/agents/platform-mapping.md`, `docs/prompts/agent-routing-concurrency.prompt.md`.
