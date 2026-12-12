# Quality Posture

Owner: Engineering
Status: active
Last verified: 2026-12-04

Strengths: strict TypeScript, passing type check, small dependency set.

Risks: one unit test file; CI skips tests and lint; stale docs (`TODO.md`, `.claude/agents/`, font name in `.impeccable.md`); two lint warnings.

Review triggers: order or pricing logic, build scripts, shared tokens, navigation. No factor-review lanes are active; factors 03, 05 and 10 are partial and would become applicable with more environment configuration or release automation.
