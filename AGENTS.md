# AGENTS.md

Entry map for agents working on the Nichols Photo Lab site (Vite, React, TypeScript, prerendered static).

## Start Here

1. `docs/references/project-overview.md`
2. `docs/ARCHITECTURE.md`
3. `docs/prompts/index.md` for workflow shortcuts
4. `.impeccable.md` and `docs/design-system/design-language.md` before UI work
5. `docs/contributing/build-and-verification.md`

Before working in an area, consult that area's `AGENTS.md` if present, orienting from `docs/references/codebase-map.md` when it exists.

**Git commits (operator-owned):** do not run `git commit` unless the operator explicitly asks in the current request.

**New workstation on native Windows:** run `powershell -NoProfile -File ".\.wavefoundry\framework\scripts\diagnose_python.ps1"` before relying on `wf.cmd`, MCP or completed install rows. If it fails, see **Python prerequisite** in `.wavefoundry/framework/seeds/011-install-wavefoundry-phase-1.prompt.md`. `python3` 3.11 or newer is required.

## Codebase and documentation questions (auto-Guru)

Operators do **not** need to say **Guru** or **Ask codebase** for questions about how this repository's **code** or **documentation** works.

You may call the `code_*` retrieval tools directly at any time. The question is whether a user's question also needs the Guru workflow.

**Pre-flight question — ask this before responding to any user message:** *does answering this need an investigation of how code or documentation works: a how-or-why question about a mechanism, usually across files?* If yes, use the Guru workflow below. If a direct lookup answers it (where something is defined, the value of one setting), call the `code_*` tools directly. Surface forms vary infinitely ("how does X work", "tell me about X", "walk me through X", "I want to understand X", "describe the Y flow"); intent does not. Apply the intent check on every message, not just messages that obviously match a phrase pattern.

When the answer is yes (the message is primarily about **understanding or explaining** how source code or project docs work — including architecture, behavior contracts, and content under `docs/`) and is **not** a wave lifecycle shortcut from `docs/prompts/index.md` (**Plan spec**, **Implement wave**, **Close wave**, etc.), adopt the **Guru** workflow:

1. Read and follow `docs/agents/guru.md` (question classification, retrieval loop, mechanism completeness, citations).
2. When MCP is available, use `code_ask(question)` for cross-cutting code questions and `docs_search` for documentation-heavy questions per Guru's classification table.
3. Complete Pass 3 validation (`code_outline`, targeted `code_read`, `code_keyword` as needed) before synthesizing — do not answer from memory or from the `code_ask` `answer` field alone.
4. When MCP is unavailable, follow Guru's **When MCP is Not Available** fallbacks in `docs/agents/guru.md`.

**Examples — anchoring the boundary (these are examples, NOT a keyword list to match against; the rule is the pre-flight question above):**

| Example user question | Route to Guru? | Reason |
| --- | --- | --- |
| "How does authentication work?" | Yes | Explicit how-question; answer comes from reading auth code. |
| "Tell me about the way authentication works" | Yes | Semantic intent = "how does it work"; surface form doesn't match keyword patterns but the answer still comes from reading auth code. |
| "Walk me through the request flow" | Yes | Code investigation; answer comes from reading routing/middleware code. |
| "I want to understand session management" | Yes | Code investigation; answer comes from reading session code. |
| "What's the structure of the API layer?" | Yes | Architecture question; answer comes from reading code + docs. |
| "Where is the rate limiter defined?" | No | Direct lookup; `code_definition` or `code_search` answers it. Use Guru if the question becomes how the rate limiter works. |
| "Explain how config loading works" | Yes | Explanation question; answer comes from reading config code. |
| "Describe the data flow from request to response" | Yes | Flow question; answer comes from reading code. |
| "Rename `getUserId` to `resolveUserId`" | No | Operational; the agent does the rename, no code-understanding required to answer. |
| "Delete the old session config" | No | Operational. |
| "Run the test suite" | No | Operational. |
| "What's the value of `MAX_RETRIES` in this file?" | No | Trivial lookup; targeted read suffices, no investigation needed. |

**Retrieval-intent reminder:** calling `code_search`, `code_keyword`, `code_read`, `code_definition`, `code_outline`, `code_callhierarchy`, `code_references`, or `code_pattern` directly is always allowed. When you reach for them in service of a user question, ask the pre-flight question again: if answering needs an investigation of how the code works, follow the Guru workflow (retrieval loop and Pass 3 validation) rather than answering from a few unvalidated hits. **This applies to delegated work too:** when you spawn a subagent for code investigation or implementation, route it through a role-typed agent (`implementer`/`guru`) or carry the MCP-first directive in its prompt — check the receiving worker's actual tools and allowlist rather than assuming inherited MCP access; follow seed 180's host-neutral orchestration fallback when unavailable and MCP-first when available, so a bare general-purpose subagent grepping by habit is the same defect; a worker on a host that defers MCP tools loads them and confirms they are callable before its first retrieval, and falls back only with a `Gapfill:` note naming why (seed 020 Retrieval Rules, seed 180); a deferred tool that has not been loaded is not unavailable (the exploration order lives in `seed-180`/`seed-211` — do not restate it).

Explicit shortcut **Guru** remains available in `docs/prompts/index.md` when the operator wants to name the mode.

### Agent platform routing

All hosts use this section plus `docs/agents/guru.md`. Claude Code (`.claude/agents/guru.md`) and Codex (`.codex/skills/wf-guru/`) add optional native surfaces.

## Project rules

- Every change stays keyboard-operable, with visible focus and meaningful screen-reader names.
- Do not start a dev or preview server; the maintainer runs it on port 3001. Do not run `npm run build` while it runs; use `npm run typecheck`.
- Licensed ABC Areal font files stay out of the repository.

## Implementation Principles

1. **Ask when intent is unclear.** When the request, code and docs leave intent, architecture or requirements unclear, ask before building on a guess. State any assumption you proceed on.
2. **Simplest solution first.** Always implement the simplest thing that could work. Do not add abstractions or flexibility that weren't explicitly requested.
3. **Don't touch unrelated code.** If a file or function is not directly part of the current task, do not modify it, even if you think it could be improved.
4. **Flag uncertainty explicitly.** If you are not confident about an approach or technical detail, say so before proceeding. Confidence without certainty causes more damage than admitting a gap.

For a consequential choice, see `docs/principles/README.md`; continue routine work directly.

## Stage Gate (repository code)

Applies to all repository code. Before the first code edit in an effort, all three are required: (1) a consolidated spec exists; (2) it is admitted into a wave via `Create wave` / `Add spec to wave`; (3) Prepare has passed on the current receipt, with typed `council-readiness` in ordinary review, or independent code-reviewer readiness approval for an operator-selected small change; legacy waves keep their prose council verdict, and with wave review disabled a clean Prepare pass is required. If any is missing, stop and route to `Plan spec`, `Create wave`, `Add spec to wave` or `Prepare wave`. Out of scope: documentation-only edits under `docs/`, prompt and framework docs that change no repository code, and an operator-approved waiver for a named scope.

## Implementation guard (product code)

Product source: `src/`, `scripts/`, `public/`, `index.html`, `vite.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `package.json`, `.github/workflows/`. Before the first edit: a spec at `docs/plans/<change-id>.md` or `docs/waves/<wave-id>/<change-id>.md` based on `docs/plans/plan-template.md`, and the readiness approval named by the current receipt. The operator may waive for a named scope; record the waiver in the spec or `docs/agents/session-handoff.md`.

## Spec Tracking (Real-Time)

Mark task and AC checkboxes `[x]` as each item completes; update the spec status in the spec and `wave.md` immediately — not at wave end.

## Framework Script Hygiene

> The framework test suite (`scripts/tests/`, `scripts/run_tests.py`) is a development-only artifact that lives in the Wavefoundry source repository and is **not included in the distribution pack**. Downstream repositories that vendor the pack do not have these files and must not attempt to run them. Ordinary framework processes keep Python bytecode in the project cache `.wavefoundry/cache/pycache/` (gitignored by the managed block), never in `__pycache__` beside the framework sources. The first cache-enabled process after `.wavefoundry/framework/VERSION` changes flushes the cache. `PYTHONDONTWRITEBYTECODE=1`, `python3 -B`, explicit read-only configuration or `WAVEFOUNDRY_DISABLE_BYTECODE_CACHE=1` disables project-cache reads and writes after configuration, with no flush, warm-up or pruning; the test runner respects those controls. Controlled read-only children also remove `PYTHONPYCACHEPREFIX` before interpreter startup. For externally configured direct invocations, unset `PYTHONPYCACHEPREFIX` at launch: configuration and the disabling switch cannot undo imports already executed during interpreter startup. Ordinary caching uses a process-wide prefix, including standard-library and site-packages bytecode; source digests and pack integrity checks do not authenticate cached bytecode. The cache is refused when `.wavefoundry/cache` or `.wavefoundry/cache/pycache` is a symlink, or on Windows a junction or other reparse point. On macOS, Linux and WSL2 it mirrors absolute source paths; on Windows the mirrored path drops the drive letter, and a long path or a locked file only skips caching (inferred, not yet run on Windows). A stray `__pycache__` under `.wavefoundry/framework/` is a defect to report, not routine cleanup.

## Shortcuts

| Phrase | Prompt |
| --- | --- |
| Plan spec | `docs/prompts/plan-spec.prompt.md` |
| Create wave | `docs/prompts/create-wave.prompt.md` |
| Add spec to wave | `docs/prompts/add-spec-to-wave.prompt.md` |
| Prepare wave | `docs/prompts/prepare-wave.prompt.md` |
| Implement wave | `docs/prompts/implement-wave.prompt.md` |
| Review wave | `docs/prompts/review-wave.prompt.md` |
| Close wave | `docs/prompts/close-wave.prompt.md` |
| Review memories (alias Memory review) | `docs/prompts/memory-review.prompt.md` |
| Refresh TechDocs (alias Author TechDocs) | `docs/prompts/refresh-techdocs.prompt.md` |
| Plan arc (alias Plan initiative) | `docs/prompts/plan-arc.prompt.md` |
| Envision project | `docs/prompts/envision-project.prompt.md` |

Full catalog: `docs/prompts/index.md`.

## Agents

Roles: `docs/agents/` (availability in `docs/agents/platform-mapping.md`). Councils: `docs/agents/specialists/`. Personas: `docs/agents/personas/`. Project-owned helpers: `.claude/agents/` (written for the earlier Next.js layout; verify paths).
