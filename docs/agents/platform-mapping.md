# Agent Platform Mapping

Owner: Engineering
Status: active
Last verified: 2026-12-04

| Role | Category | Canonical doc | Native wrapper |
| --- | --- | --- | --- |
| architecture-reviewer | review | `docs/agents/architecture-reviewer.md` | — |
| code-reviewer | review | `docs/agents/code-reviewer.md` | — |
| frontend-developer | build | `docs/agents/frontend-developer.md` | — |
| guru | specialist | `docs/agents/guru.md` | `.claude/agents/guru.md` |
| implementer | build | `docs/agents/implementer.md` | — |
| performance-reviewer | review | `docs/agents/performance-reviewer.md` | — |
| planner | coordinate | `docs/agents/planner.md` | — |
| qa-reviewer | review | `docs/agents/qa-reviewer.md` | — |
| security-reviewer | review | `docs/agents/security-reviewer.md` | — |
| archetype-council | specialist | `docs/agents/specialists/archetype-council.md` | — |
| council-chair | specialist | `docs/agents/specialists/council-chair.md` | — |
| reality-checker | specialist | `docs/agents/specialists/reality-checker.md` | — |
| red-team | specialist | `docs/agents/specialists/red-team.md` | — |
| senior-engineering-challenger | specialist | `docs/agents/specialists/senior-engineering-challenger.md` | — |
| wave-coordinator | coordinate | `docs/agents/wave-coordinator.md` | — |

The project-owned helpers in `.claude/agents/` are separate from these roles. No factor-review lanes are active.

## Auto-Guru routing

`AGENTS.md` plus `docs/agents/guru.md` for all hosts; Claude Code and Codex add native surfaces.

## Skills

Host directories and skills rendered on disk:

- `.claude/skills/`: wf-close-spec, wf-close-wave, wf-contract, wf-council, wf-evaluate-decision, wf-explain, wf-guru, wf-implement-wave, wf-memory-review, wf-pause-wave, wf-plan-spec, wf-prepare-wave, wf-review-plan, wf-review-wave, wf-stats, wf-upgrade
- `.codex/skills/`: wf-close-spec, wf-close-wave, wf-contract, wf-council, wf-evaluate-decision, wf-explain, wf-guru, wf-implement-wave, wf-memory-review, wf-pause-wave, wf-plan-spec, wf-prepare-wave, wf-review-plan, wf-review-wave, wf-stats, wf-upgrade

Skills render on `wf setup` and **Upgrade Wavefoundry**; doc-gated skills render only where the backing prompt exists. On Claude, `wf-close-wave`, `wf-close-spec`, `wf-package` and `wf-upgrade` are operator-invoked.

## Personas

| Persona | Metadata | Doc |
| --- | --- | --- |
| first-time-film-customer | `Role: first-time-film-customer`, `Category: persona` | `docs/agents/personas/first-time-film-customer.md` |
| regular-film-customer | `Role: regular-film-customer`, `Category: persona` | `docs/agents/personas/regular-film-customer.md` |
| lab-counter-staff | `Role: lab-counter-staff`, `Category: persona` | `docs/agents/personas/lab-counter-staff.md` |
| site-maintainer | `Role: site-maintainer`, `Category: persona` | `docs/agents/personas/site-maintainer.md` |
