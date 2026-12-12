# Wave Record

Owner: Engineering
Status: implementing
Last verified: 2026-12-11
review-evidence-source: events.jsonl

review-policy-reprepare-required: false
wave-id: `06bt5 film-orbit-hero`
Title: Film Orbit Hero

## Objective

Visitors to the /film page, on phones and desktops, see every distinct film photo the lab has orbiting a large FILM wordmark and get one clear "View Pricing" button, in place of the one-photo-at-a-time slideshow hero. Only the film hero changes; the rest of /film, the nav bar's design and the other pages' heroes stay as they are.

## Specs

Spec ID: `06awh-enh film-orbit-hero`
Spec Status: `planned`

## Participants

- Coordinator: Claude Code session (operator decides at each gate)
- Write-owning roles: <roles selected during Prepare wave>
- Requested review lanes: none
- Required review lanes: code-reviewer, architecture-reviewer, docs-contract-reviewer

## Wave Summary

One change: `06awh-enh film-orbit-hero` ports the approved prototype (`docs/prototypes/film-orbit/index.html`) into the real film hero, adds `sharp` to make web-sized copies of the photos, and keeps the photographer credit data in a new module. Builder lanes: `frontend-developer` for the component, generic `implementer` for the generator, config and deletions.

## Watchpoints

- Watchpoint: `sharp` is a native dependency: the deploy workflow's `npm ci` on Node 22 must install it (spec AC-11, Risks R1).
- Resized copies go to `public/orbit/`, never `public/FILM/`, or the dev server's watcher loops; the async generator runs twice per build and its second run must change nothing (spec Requirements 4-5, AC-11).
- A failed resize stops dev start and build with an error; originals are never a fallback (spec Requirement 6, AC-12).
- The nav's solid state must be in the prerendered HTML; this touches `NavBar.tsx`, `entry-server.tsx` and `scripts/build.mjs`, which every page uses (spec Requirement 14, AC-5).
- At 390px wide the ink-fitted description comes out near 12px; the maintainer judges it on a device (spec Risks R3, AC-9).
- `npm run build` cannot run while the maintainer's dev server is up, so the prerender check (AC-8) is the maintainer's or CI's.
- Follow-up (separate change, not this wave): `DxEdgeCode.tsx` and `dxCode.ts` become unused once the old hero is deleted.
- Safari showed no images when the prototype was opened from disk; check Safari on the dev server (AC-9).

## Finding Synthesis

<!-- wave:finding-synthesis begin -->
| Current finding | Disposition | Open block | Repair | Approval recheck |
| --- | --- | --- | --- | --- |
| — | — | — | — | — |

*Machine review state — 0 findings; current: do_now 0, maybe_later 0, dont_do_later 0, not_issue 0*
<!-- wave:finding-synthesis end -->

## Review Evidence

<!-- wave:review-status begin -->
| Signoff | Phase | State | Why | Next action |
| --- | --- | --- | --- | --- |
| council-readiness | readiness | approved | council-chair approved readiness after every affected repair (local account: keatonhacking) | none |
| council-delivery | delivery | pending | no current executed approval | record approval evidence for council-delivery |
| code-reviewer | readiness | approved | code-reviewer approved readiness after every affected repair (local account: keatonhacking) | none |
| code-reviewer | delivery | pending | no current executed approval | record approval evidence for code-reviewer |
| architecture-reviewer | readiness | approved | architecture-reviewer approved readiness after every affected repair (local account: keatonhacking) | none |
| architecture-reviewer | delivery | pending | no current executed approval | record approval evidence for architecture-reviewer |
| docs-contract-reviewer | readiness | approved | docs-contract-reviewer approved readiness after every affected repair (local account: keatonhacking) | none |
| docs-contract-reviewer | delivery | pending | no current executed approval | record approval evidence for docs-contract-reviewer |
| operator-signoff | delivery | pending | no current executed approval | record approval evidence for operator-signoff |
<!-- wave:review-status end -->

- operator-signoff: <approved when operator confirms closure>

## Dependencies

- No external wave dependencies. Declare intra-wave dependencies with a `Depends On:` line containing full backticked spec IDs in each roster entry under `## Specs`.

## Review Checkpoints

## Context Efficiency

<!-- wave:context-efficiency begin -->

Estimated context avoided uses whole eligible text-file, workflow-prompt and derived-artifact credits, minus recorded request and response tokens. This baseline does not prove what an agent otherwise would have read or spent. Any quality-equivalent paired-evaluation residual is recorded separately in the checkpoint state and included in the total.

| Stage | Tool calls | Estimated context avoided |
| --- | ---: | ---: |
| plan | 65 | 24,158 |
| implement | 30 | 0 |
| review | 1 | 0 |
| **Total** | **96** | **24,158** |

<!-- wave:context-efficiency-state {"generation":65,"measurement_status":"healthy","pending":false,"schema_version":1,"stages":{"implement":{"calls":30,"content_source_credit":0,"derived_artifact_credit":0,"direct_net":-3344,"estimated_tokens_saved":0,"matched_pair_residual":0,"paired_evaluation_count":0,"request_debit":779,"response_debit":7331,"source_credit_count":0,"source_credit_drop_count":0,"structural_source_credit":0,"workflow_prompt_credit":4766},"plan":{"calls":65,"content_source_credit":41210,"derived_artifact_credit":33824,"direct_net":24158,"estimated_tokens_saved":24158,"matched_pair_residual":0,"paired_evaluation_count":0,"request_debit":2496,"response_debit":53389,"source_credit_count":15,"source_credit_drop_count":0,"structural_source_credit":0,"workflow_prompt_credit":5009},"review":{"calls":1,"content_source_credit":0,"derived_artifact_credit":0,"direct_net":-2711,"estimated_tokens_saved":0,"matched_pair_residual":0,"paired_evaluation_count":0,"request_debit":10,"response_debit":2701,"source_credit_count":0,"source_credit_drop_count":0,"structural_source_credit":0,"workflow_prompt_credit":0}},"store_instance_id":"1bfb3b59bf0743f499c50606486f8be3","totals":{"calls":96,"content_source_credit":41210,"derived_artifact_credit":33824,"direct_net":18103,"estimated_tokens_saved":24158,"matched_pair_residual":0,"paired_evaluation_count":0,"request_debit":3285,"response_debit":63421,"source_credit_count":15,"source_credit_drop_count":0,"structural_source_credit":0,"workflow_prompt_credit":9775},"wave_id":"06bt5 film-orbit-hero"} -->
<!-- wave:context-efficiency end -->

<!-- wave:exploration-avoided begin -->
<!-- wave:exploration-avoided-state {"cited_events":0,"credited_records":0,"estimated_exploration_avoided":0,"surfaced_events":0} -->
<!-- wave:exploration-avoided end -->
