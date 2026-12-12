# ROES Web Components evaluation page (/roes-test)

Spec ID: `06bad-enh roes-test-page`
Spec Status: `planned`
Owner: Engineering
Status: planned
Last verified: 2026-12-11
Wave: 06ccz roes-test-page

## Rationale

The lab is deciding whether to embed print ordering via SoftWorks' ROES Web Components. The bundle is a global-CSS, global-event-bus Vue app with no shadow DOM, so its fit with this site (styling leakage, theming reach, order data shape, localhost behavior) cannot be judged from docs. A throwaway, isolated page answers those questions cheaply before any commitment.

The operator's brief was written for Next.js 15. This repository is Vite + React 19 + react-router, prerendered static (`vite.config.ts`, `src/App.tsx`), so the Next-specific items are adapted: rewrites become Vite dev-server proxy entries, "route layout" CSS scoping becomes a link tag the route component adds and removes, `'use client'` is moot.

## Product Intent

The maintainer gets a private `/roes-test` page that loads the ROES editor against SoftWorks' test catalog, themed in Nichols branding, with a product switcher and a cart that exposes the raw `add_to_cart` payload, so they can decide on embedding with evidence. Every other page and global style is unchanged. This is an evaluation: no upload, checkout or payment.

## Requirements

1. Add a route `/roes-test` rendering one page component under `src/roes/`. No edit to any existing page component or to `src/globals.css`. Edits outside `src/roes/` are limited to: the route line in `src/App.tsx`, the proxy block in `vite.config.ts`, a `vite-env.d.ts` typing for the env var if missing, and `.env.local`.
2. The API key is read from `import.meta.env.VITE_ROES_API_KEY`, set in `.env.local` (gitignored by `.env*.local`). The key is never written into tracked files. The operator supplied a replacement key in chat; it replaces the one in the original brief.
3. Vite dev proxy: `/api/v2` proxies to `https://roeswebtest.com` with `changeOrigin`. Any further relative-path 404s found in the browser (for example `/fonts/`) get additional proxy entries, but only for paths that do not collide with `public/` or existing routes (`/fonts/ABCAreal*` lives in `public/fonts/`, so a `/fonts` proxy must not shadow it; use a narrower path or document the collision).
4. ROES `style.css` is added as a `<link>` only while the page is mounted and removed on unmount. It is never referenced from `index.html` or any shared layout. The module script `roesWebComponents.js` is injected once (guarded by a module-level flag and an existing-tag check) and left loaded after unmount, since the bundle cannot be unloaded.
5. Bus wiring: poll every 300 ms for `window.$roes`; emit `apikey` once per page session (module-level flag, not component state); register `config_loaded`, `add_to_cart` and `workspace_changed` listeners once, with a module-level guard against StrictMode double-mount and HMR, and call `EventBus.off` on unmount when it exists. On `config_loaded` emit `roes_set_product` with the default product and productpath, then `set_images` with the demo gallery.
6. The mount `<div id="roes-order-item-editor">` renders before the script is injected.
7. Product thumbnails for the five demo ids render via `roes_render_product_thumbnail` into per-product divs; clicking one emits `roes_set_product` for it. Thumbnails are real `<button>` elements with an accessible name, visible focus, keyboard operable.
8. Cart: collects `add_to_cart` order items in component state, renders each with `roes_render_orderitem_thumbnail`, and shows each raw order item as pretty JSON in a collapsible `<details>` panel. A remove button per item has an accessible name. `workspace_changed` payloads are logged to the console.
9. Theming: a CSS module scoped under a wrapper class overrides every `--variable` actually defined on `#roes-web` in ROES `style.css`, where a sensible mapping to existing tokens in `src/globals.css` exists (`--paper-white`, `--black`, `--darkroom-red`, `--bw-*`, `--font-sans`). No new hardcoded colors where a token exists. The list of variables defined in `style.css` is recorded in the Progress Log.
10. Accessibility per project rule: keyboard-operable, visible focus, meaningful names on everything this change authors.

## Scope

**Problem statement:** There is no way to see how ROES behaves, looks and leaks inside this site.

**In scope:**

- `src/roes/` page, CSS module and bus helper
- Route line in `src/App.tsx`
- Dev proxy in `vite.config.ts`
- `.env.local` (untracked) and env typing
- Findings report to the operator (evaluation answers 1-5 from the brief)

**Out of scope:**

- Upload, checkout, payment, order submission to the lab
- Production hosting of the proxy (the proxy is dev-only; a production embed would need `roeswebtest.com` or the live ROES host reachable directly or via a real server rewrite, which is an open question for the report)
- Prerendering or sitemap entry for `/roes-test`, and a `routeMeta.ts` entry. Unlisted, it is client-rendered only and gets the not-found title; flagged, not fixed
- Edits to any existing page, `globals.css`, nav or footer

## Acceptance Criteria

- [ ] AC-1: With the maintainer's dev server on port 3001, `/roes-test` loads the editor against the test catalog and the `apikey`, `config_loaded`, `roes_set_product` and `set_images` sequence completes; the editor shows the demo gallery images. Fails if the bundle never initializes or API calls 404.
- [ ] AC-2: Under StrictMode and after an HMR edit, `apikey` is emitted once and each listener fires once per event (console log count shows one entry per add_to_cart / workspace_changed).
- [ ] AC-3: Clicking each of the five product thumbnails switches the editor's product; the thumbnails are reachable and activatable by keyboard with a visible focus ring.
- [ ] AC-4: Adding an item in the editor appends a cart entry with a rendered thumbnail and a collapsible raw JSON panel; removing it works by keyboard.
- [ ] AC-5: Navigating from `/roes-test` to `/` removes ROES `style.css` from the document (`link` absent) and the nav, buttons and inputs on `/` and on `/roes-test` outside `#roes-web` are visually unchanged versus before the page existed. The maintainer confirms visually; computed-style spot checks recorded in the Progress Log.
- [ ] AC-6: Theme variables are overridden; before/after observations on what is fully restylable, variable-only, or fixed are recorded for the report. This AC establishes the intent (an informed embed decision): the final report answers brief items 1-5.
- [ ] AC-7: `npm run typecheck` and `npm run lint` pass for the files this change authors or edits, and no diff appears in files outside the Requirement 1 list.
- [ ] AC-8: The API key does not appear in any tracked file (`git grep` for its prefix returns nothing).

## Tasks

- [ ] Fetch `style.css` and `roesWebComponents.js` (read-only) and list defined `#roes-web` variables
- [ ] Add `.env.local` key and env typing
- [ ] Add `/api/v2` proxy in `vite.config.ts`
- [ ] Build `src/roes/RoesTestPage.tsx`, `roesBus.ts`, `RoesTestPage.module.css`
- [ ] Add route in `src/App.tsx`
- [ ] Typecheck and lint
- [ ] Operator checks the page on :3001 (no server started by the agent), records console and network findings
- [ ] Write findings report

## Agent Execution Graph

1. Asset inspection, then env and proxy, then page and CSS, then route, then typecheck and lint, then operator visual check, then report. Strictly sequential; one write owner.

| Workstream | Owner | Depends On | Notes |
| --- | --- | --- | --- |
| Asset inspection | implementer | wave prepared | Read-only fetch into the scratchpad |
| Env, proxy, page, route | implementer | Asset inspection | |
| Visual and network verification | operator | Page | Agent may not start a server or build |
| Report | implementer | Verification | |

## Serialization Points

**Review targets (repo-relative paths):**

- `src/roes/`
- `src/App.tsx`
- `vite.config.ts`

## Affected Architecture Docs

N/A. Isolated evaluation route; no boundary, flow or invariant moves.

## AC Priority

| AC | Priority | Rationale |
| --- | --- | --- |
| AC-1 | required | Nothing else is evaluable otherwise |
| AC-2 | required | Double-registration is a named known problem |
| AC-3 | important | Brief asks for it |
| AC-4 | required | Source of the orderItem findings |
| AC-5 | required | Leak check is a core question |
| AC-6 | important | Theming reach is a core question |
| AC-7 | required | Change-local hygiene and isolation |
| AC-8 | required | Secret hygiene |

## Progress Log

| Date | Update | Evidence |
| --- | --- | --- |
| 2026-12-11 | Operator: "Start the wave or at least a prototype" and "ignore the Next rewrites". Planner reading: waiver of the Prepare gate for a prototype limited to `src/roes/`, the `/roes-test` route line in `src/App.tsx`, the `server.proxy` block in `vite.config.ts` and untracked `.env.local`. Wave `06ccz roes-test-page` created and spec admitted; Prepare NOT passed, no readiness approvals recorded. Any production embed needs a normal Prepare. | `wf_prepare_wave` dry_run: council-readiness and code-reviewer approvals pending |
| 2026-12-11 | Prototype built; `npm run typecheck` and eslint on the touched files clean; key absent from tracked files (`git grep` empty); `/api/v2` and ROES fonts reachable at roeswebtest.com. Browser behavior unverified (no server started by agent). `#roes-web` variables defined in style.css: every `--` name found by grepping the fetched file, themed in `RoesTestPage.module.css` except spacing/layout ones (`--header-*`, `--sidebar-margin/padding`, `--rail-col-*`, `--spinner-size`, `--backdrop-blur`) | typecheck and eslint output |
| 2026-12-11 | Finding: the ROES bundle does NOT create `#roes-web` (string absent from roesWebComponents.js); the host must supply it or theme variables never apply. style.css also has a bare `main{display:flex;overflow:hidden}`, `body{overflow:hidden}`, `*{margin:0;padding:0}` and `button,li{color:var(--btn-text-color)}` that leak page-wide. Thumbnails render the blank product template, not gallery images | Bundle/style.css grep; operator screenshots |
| 2026-12-11 | Finding: the operator-supplied key resolves to config `NicholsRW` (the lab's own test catalog), not SoftWorks' sample catalog, so the brief's demo product ids return `No uQZMN5G found` and the editor showed no preview or thumbnails. Real ids found via `POST /api/v2/products/id` (4x6 `apSPmeo`, 5x7 `SSSju2N`, 8x10 `h19IbJ4`, 8x8 `42bBFK6`, 8x10 Canvas `fRVzBfj`). Launch response also carries per-config `css`, `css_nichols`, `css_roeslaunch` fields (ROES supports server-side styling) and fields that look like lab secrets (`zipkey`, `templateaccesspw`) delivered to the browser: raise with SoftWorks. Restyled to the film stock page language (pills, 2px rules, red action, square corners). Product-path format for Nichols (`standard/<category>/<product>`) is unverified and not used | curl of /api/v2/launch/apikey and /api/v2/products/id; operator screenshots |
| 2026-12-11 | Findings from console: (1) ROES fetches the config's `css` URL (`nicholsphotolab.website/neos/NicholsRW_Overrides.css`, unresolvable) through `/api/v2/fetch/` and gets 500; the bundle catches it ("css unreachable"). Were it reachable, ROES would append the lab's stylesheet to document head, a second, server-controlled global style source. (2) `set_images` sent immediately after `roes_set_product` throws `u.value.productView.packageimagemode` (workspace has no product yet); page now defers set_images to the first `workspace_changed` with a 2s fallback. Unverified in browser. (3) Unrelated: hydration mismatch in `FontFace` (pre-existing local change) | Operator console screenshot; bundle reading |
| 2026-12-11 | Verified in headless Chrome against the maintainer's running :3001 (Playwright driving the real page; no server started by the agent): editor loads NicholsRW, product switching changes price list and preview aspect, dragging a gallery image onto the print enables Add to Cart, add_to_cart fills the cart with thumbnail and raw JSON. Findings: host page must supply layout for `#workspace-wrapper` (display:flex column, height 100%) and `#crop-options-container` (flex row, min-height 0) or the workspace renders as a 2400px block; add button needs an image dragged onto the print (double-click does nothing); ROES hard-codes a green add-button hover (#268526) outside its variables; `TypeError ... packageimagemode` fires on initial load and each product change but the editor keeps working (ROES-internal race). orderItem: `totalprice` (0.6 for 4x6 luster x1), `template` (_id, productpath, label, bounds, nodes[].image with url/width/height/filename, nodes[].crop, rotation, quantity, options[] with price tiers and `overridesadd.preferredqueue`, `preferredqueue` e.g. `Noritsu_Printing_Luster_1`, `packageimagemode`), `addtime`. No customer, shipping or order number: those belong to ROES checkout | Playwright run, `orderitem.json` in scratchpad |
| 2026-12-11 | Add-on cards (Mounting, Spray, Texture): `src/roes/addons.ts` + `addons.module.css`. Verified in headless Chrome: `_id` alone yields no inherited options (5x7 `{_id}` shows none; with `productpath` `standard/UJz4vlK/<id>` all three groups appear); class names match the 9.4.5 markup (`option-group`, `option-wrapper`, `radiobox-label`, `price-label`, plus `option-sublabel`); re-clicking a checked radio clears it, so the No card clicks the checked radio; `workspace_changed` does NOT fire on option changes (only crop/move/image edits via an optional changeCallback), so cards sync from the inputs (CSS `:has(input:checked)`, aria via click/change, bus `options_updated`/`order_changed`); ROES disables only Masonite at some sizes and does not enforce texture or mounting size limits, so the page applies them (unavailable at 20x30: Linen, Canvas; at 40x60: all textures and Mountboard); options land in `orderItem.template.options[]` with id, label, price tiers, totalprice, quantity (area in sq in); price total updates ($0.60 + 3.74 + 1.92 + 1.44 = $7.70). Test catalog prices differ from the live site list in the brief (Gatorfoam 3.74 vs 4.35) | Playwright runs, orderitem2.json |
| 2026-12-11 | Spec drafted from operator brief; stack mismatch (brief says Next.js, repo is Vite) adapted; operator replaced the API key in chat | Read of `vite.config.ts`, `src/App.tsx`, `src/routeMeta.ts`, `package.json` |

## Decision Log

| Date | Decision | Reason | Alternatives |
| --- | --- | --- | --- |
| 2026-12-11 | Add a Vite dev proxy and a mount-scoped `<link>` for style.css; route unlisted in `routeMeta` | Planner default: simplest equivalent of the Next rewrite and route-layout asks in this stack. Reverses if the maintainer wants the page in production builds. | A Cloudflare/server rewrite (no server exists); a root `index.html` link (leaks globally, rejected by brief) |
| 2026-12-11 | Key goes in `.env.local` as `VITE_ROES_API_KEY` | Operator brief asked for `.env.local`; `VITE_` prefix is Vite's equivalent of `NEXT_PUBLIC_`; the operator supplied the replacement key | Hardcoding (rejected) |
| 2026-12-11 | Execution mechanics: Selected the simplest route-scoped approach over a sandboxed iframe. Iframe would fully isolate CSS but then the page cannot share tokens or the bus and misrepresents an embed. Mechanism efficacy: a proxy only fixes the localhost case, which is the dev case; production behavior is reported as unknown. | Planner default | iframe isolation |

## Risks

| Risk | Mitigation |
| --- | --- |
| Bundle behavior on localhost differs beyond `/api/v2` (other relative URLs) | Maintainer reads Network tab; extra proxy entries added in a follow-up edit |
| `/fonts` proxy would shadow `public/fonts` | Narrow path only; collision check in Requirement 3 |
| ROES CSS leaks while mounted (page's own nav) | Reported as a finding; mount-scoped link limits it to this route |
| Cannot screenshot or run a server (project rule) | Operator supplies screenshots and console/network output; claims about visuals stay `unverified` until then |
| `routeMeta` has no entry, so title is "Page Not Found" on this route | Flagged; cosmetic for an evaluation page |
| Pasted key is a credential-like value | Kept in untracked `.env.local`; AC-8 |

## Session Handoff

See `docs/agents/session-handoff.md` for current session state.
