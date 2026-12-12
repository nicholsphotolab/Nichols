# Agent Routing and Concurrency

Owner: Engineering
Status: active
Last verified: 2026-12-04

## Behavior

- Read-only lanes may run in parallel; write-owning lanes own distinct files.
- Serialize `src/globals.css`, `src/App.tsx`, `src/routeMeta.ts`, `src/order/`, `scripts/`, `AGENTS.md` and `docs/prompts/`.
- Pause for file-level review before broad framework maintenance.
- The coordinator rereads files after delegated writes.
- Spawn agents only when the operator permits it.
