# Wave Record

Owner: Engineering
Status: paused
Last verified: 2026-12-19
review-evidence-source: events.jsonl

review-policy-reprepare-required: false
wave-id: `06bt5 film-orbit-hero`
Title: Film Orbit Hero

## Objective

Visitors to the /film page, on phones and desktops, see every distinct film photo the lab has orbiting a large FILM wordmark and get one clear "View Pricing" button, in place of the one-photo-at-a-time slideshow hero. Only the film hero changes; the rest of /film, the nav bar's design and the other pages' heroes stay as they are.

## Specs

Spec ID: `06awh-enh film-orbit-hero`
Spec Status: `active`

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
| bw-spacing | do_now | no | completed | code-reviewer |
| gallery-publish | do_now | no | completed | architecture-reviewer |

*Machine review state — 2 findings; current: do_now 2, maybe_later 0, dont_do_later 0, not_issue 0*
<!-- wave:finding-synthesis end -->

## Review Evidence

<!-- wave:review-status begin -->
| Signoff | Phase | State | Why | Next action |
| --- | --- | --- | --- | --- |
| council-readiness | readiness | approved | council-chair approved readiness after every affected repair (local account: repri) | none |
| council-delivery | delivery | approved | council-chair approved delivery after every affected repair (not receipt-bound) (local account: repri) | none |
| code-reviewer | readiness | approved | code-reviewer approved readiness after every affected repair (local account: repri) | none |
| code-reviewer | delivery | approved | code-reviewer approved delivery after every affected repair (not receipt-bound) (local account: repri) | none |
| architecture-reviewer | readiness | approved | architecture-reviewer approved readiness after every affected repair (local account: repri) | none |
| architecture-reviewer | delivery | approved | architecture-reviewer approved delivery after every affected repair (not receipt-bound) (local account: repri) | none |
| docs-contract-reviewer | readiness | approved | docs-contract-reviewer approved readiness after every affected repair (local account: repri) | none |
| docs-contract-reviewer | delivery | approved | docs-contract-reviewer approved delivery after every affected repair (not receipt-bound) (local account: repri) | none |
| operator-signoff | delivery | withheld | repaired findings require fresh approval: bw-spacing, gallery-publish | record a fresh independent approval for operator-signoff |
<!-- wave:review-status end -->

- operator-signoff: <approved when operator confirms closure>

## Dependencies

- No external wave dependencies. Declare intra-wave dependencies with a `Depends On:` line containing full backticked spec IDs in each roster entry under `## Specs`.

## Review Checkpoints

### Current delivery assessment

2026-12-19: Intent outcome: partial. The operator approved circular desktop orbits and smaller mobile photos in Safari. The clean run produced 25 resized copies and the pricing link is prerendered. Independent code and architecture checks confirmed the repaired spacing and failed gallery publication cases. The code reviewer confirmed partial intent. The operator deferred precise ABC Areal verification. Deployment and hydration evidence remain incomplete.

Delivery council uses the standard primer with red-team and rotating architecture-reviewer. The challenge covers duplicate assets, corrupt files and animation callbacks after unmount. The original failing controls and successful repairs are in the typed evidence. Both seats agreed to retain ordered publication over an atomic generation switch for the tested resize failures. The chair approved the repairs with partial intent. Required AC-1, AC-2, AC-4, AC-6, AC-10 and AC-12 passed independent reconciliation. AC-8 was then confirmed in isolation. AC-5, AC-7 and AC-11 need further evidence. Important AC-9 passed and AC-3 has a documented operator deferral.

## Context Efficiency

<!-- wave:context-efficiency begin -->

Estimated context avoided uses whole eligible text-file, workflow-prompt and derived-artifact credits, minus recorded request and response tokens. This baseline does not prove what an agent otherwise would have read or spent. Any quality-equivalent paired-evaluation residual is recorded separately in the checkpoint state and included in the total.

| Stage | Tool calls | Estimated context avoided |
| --- | ---: | ---: |
| credit_history_unavailable | 0 | 0 |

<!-- wave:context-efficiency-state {"generation":132,"measurement_status":"credit_history_unavailable","pending":false,"schema_version":1,"stages":{"implement":{"calls":69,"content_source_credit":100885,"derived_artifact_credit":1052,"direct_net":-63562,"estimated_tokens_saved":0,"matched_pair_residual":0,"paired_evaluation_count":0,"request_debit":2960,"response_debit":162539,"source_credit_count":27,"source_credit_drop_count":0,"structural_source_credit":0,"workflow_prompt_credit":0},"plan":{"calls":282,"content_source_credit":488598,"derived_artifact_credit":2850,"direct_net":-63166,"estimated_tokens_saved":0,"matched_pair_residual":0,"paired_evaluation_count":0,"request_debit":18071,"response_debit":547271,"source_credit_count":89,"source_credit_drop_count":0,"structural_source_credit":0,"workflow_prompt_credit":10728},"review":{"calls":16,"content_source_credit":5629,"derived_artifact_credit":0,"direct_net":-45201,"estimated_tokens_saved":0,"matched_pair_residual":0,"paired_evaluation_count":0,"request_debit":163,"response_debit":50667,"source_credit_count":4,"source_credit_drop_count":0,"structural_source_credit":0,"workflow_prompt_credit":0}},"store_instance_id":"75692532b3ca4439b2039cf0db2ed004","totals":{"calls":367,"content_source_credit":595112,"derived_artifact_credit":3902,"direct_net":-171929,"estimated_tokens_saved":0,"matched_pair_residual":0,"paired_evaluation_count":0,"request_debit":21194,"response_debit":760477,"source_credit_count":120,"source_credit_drop_count":0,"structural_source_credit":0,"workflow_prompt_credit":10728},"wave_id":"06bt5 film-orbit-hero"} -->
<!-- wave:context-efficiency end -->

<!-- wave:exploration-avoided begin -->
<!-- wave:exploration-avoided-state {"cited_events":0,"credited_records":0,"estimated_exploration_avoided":0,"surfaced_events":0} -->
<!-- wave:exploration-avoided end -->
