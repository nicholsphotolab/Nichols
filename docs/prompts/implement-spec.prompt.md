# Implement Spec

Owner: Engineering
Status: active
Last verified: 2026-12-04

Shortcut: **`Implement spec`**

## Behavior

Stage gate: do not edit repository code until the change is documented, admitted into a wave and Prepare has passed on the current receipt (see `AGENTS.md` **Stage Gate** and **Implementation guard (product code)**). Missing a step: route to Plan spec, Create wave, Add spec to wave or Prepare wave.

Call `memory_brief(context='pre_implementation', targets=[...])`, ground the plan in MCP code navigation, mark tasks and ACs as completed, and validate docs with `wf_validate_docs` at handoff.

Full contract: `.wavefoundry/framework/seeds/180-implement-spec.prompt.md`. Read it before acting.
