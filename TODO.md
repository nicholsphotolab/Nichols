# TODO

Pending tasks tracked outside of conversation so they don't get lost.

## ⚠️ Not fully checked with Wavefoundry (noted Dec 2026)

Everything in the commit titled "Add ROES test page, film orbit hero, compact nav
and Wavefoundry scaffolding" went in as one batch and has **not** been through
Wavefoundry's full process. Treat it as unreviewed until it has.

- **ROES test page (`src/roes/`, the `/roes-test` route, the `server.proxy` block
  in `vite.config.ts`):** built as a prototype under an operator waiver. Its
  spec (`docs/waves/06ccz roes-test-page/`) was admitted to a wave, but Prepare
  never passed (the `council-readiness` and `code-reviewer` approvals were never
  given), no review lanes ran, no acceptance criteria are marked done, and the
  wave is not closed.
- **Film orbit hero, photo credits, `FilmHero` removal, `FontFace`, `NavBar`,
  build script and static-data changes, `routeMeta`, `index.html`, ESLint,
  package files, README:** local work from before the ROES page, committed as it
  stood. Not reviewed by the agent that made this commit, and not tied to a spec
  or wave in this commit.
- **Docs, design-system component spec, `.wavefoundry/`, `.codex/`, `.claude/`
  hooks, skills and agents, `AGENTS.md`, `CLAUDE.md`, `.mcp.json`:** added in
  bulk. `wf_validate_docs` passed on the docs when last run, but nothing else was
  checked.
- **Only verified:** `npm run typecheck` and ESLint on `src/roes`, plus manual
  headless-Chrome checks of the ROES page. No other test run, no real iPhone or
  Safari check.

To clear this: Plan spec, then Prepare, Review and Close wave for each piece
above, starting with the ROES test page.

---

## 🖼️ Image optimization (pending)

The cutout canister WebPs were optimized (Nov 2024) but several other images
are still oversized and decode to huge bitmaps at runtime, causing scroll jank.

### Photoshop workflow

For each: `Image → Image Size → [target width]` → `Edit → Convert to Profile → sRGB`
→ `File → Export → Export As → WebP` with all metadata checkboxes off.

| File | Current | Target | Quality | Used by |
| --- | --- | --- | --- | --- |
| `public/Hero-Film.webp` ⚠️ priority | 6573×4701, 248 KB | 2000 px, ~150 KB | Lossy 70 | Home services carousel — film card |
| `public/C-41.webp` | 2469×3456, 115 KB | 1500 px, ~80 KB | Lossy 70 | `/film` stock card |
| `public/B&W.webp` | 2469×3456, 237 KB | 1500 px, ~100 KB | Lossy 70 | `/film` stock card |
| `public/E-6.webp` | 2469×3456, 124 KB | 1500 px, ~80 KB | Lossy 70 | `/film` stock card |
| `public/Hero.jpg` | 5.7 MB | 2000 px webp, ~300 KB | Lossy **80** | Home hero (full-bleed) |

Save each over the existing filename in `public/` so no code changes are needed.
For `Hero.jpg`, export as `hero.webp` and I'll swap the reference in
`app/components/Hero.tsx`.

### Why the priority

`Hero-Film.webp` decodes to ~120 MB of RAM at 6573×4701, even though the file
is only 248 KB. That's the kind of allocation that drops scroll frames on the
home carousel.

### After optimization

Delete the unused PNG originals from `public/` (`C41.png`, `B&W.png`, `E-6.png`,
`hero.png`) — ~38 MB of dead weight not referenced anywhere in code.

---

## Other open items (from earlier conversations)

- **Pricing rules** — confirm per-exposure rates and exposure options for sizes
  beyond 35mm / 110 (currently 120, 4×5, 5×7, 8×10 only charge `basePrice`).
  Defined in `app/film/stocks.ts` → `SHARED_RATES` and `SHARED_EXPOSURES`.
- **Multi-roll estimate drawer** — design discussion noted; not implemented.
  Likely a floating tally drawer with persistent localStorage state.
- **Shipping / drop-off CTAs** on price pages — pending decision on dual CTA
  vs single "How to send us your film" page.
- **Pages still 404** — `/prints`, `/video`, `/passport`, `/about` are linked
  in the nav but have no routes.
- **Tagline** — Option J variant with in-house emphasis chosen but not yet
  added to the hero.
- **Online payment for scans (maybe, someday; noted Dec 2026)** — customer pays
  online, then gets their Dropbox link automatically. Simplest idea: online
  invoice (e.g. Stripe) plus an automation such as Zapier, tried by hand first.
  Check whether LabWorks or the current card processor already offers
  pay-by-link, and keep each customer's link tied to their own order.
- **Master files in `public/` (later; noted Dec 2026)** — the apparently unused
  large files (e.g. `Reel Video.mp4`, `hero.jpg`) are masters. Remove them or
  move them out of `public/` later; leave them for now. Verify each is unused
  first.
- **Oversized images (later)** — compress and resize; see the table above.

---

## 🧾 ROES ordering: go-live investigation (in progress; noted Dec 2026)

Goal: take the `/roes-test` prototype to a real ordering flow. Before any build,
find out how ROES is set up on the lab side. Being done by hand on the lab's
computers; an agent (Codex) can pick up from here. Do not put API keys,
passwords or tokens in this file, in chat messages or in the repo.

### What is already built (prototype, not production)

- Test page at `/roes-test` (`src/roes/`): size picker page, then an ordering
  page with the ROES editor, add-on cards (Mounting, Spray, Texture), a crop
  grid, Edit-to-move on phones, a pinned add-to-cart bar and photo carousel.
  Only the `add_to_cart` event is handled; no upload, checkout or payment.
- Dev only: Vite proxies `/api/v2` and ROES fonts to SoftWorks' test server
  `roeswebtest.com`. There is no such proxy in a static production build.
- Key lives in `.env.local` as `VITE_ROES_API_KEY` (gitignored). Config name is
  `NicholsRW`.
- Prototype spec and findings: `docs/waves/06ccz roes-test-page/`. The stage
  gate was waived for the prototype only; a real build needs a normal Plan spec
  and a passing Prepare.

### What we know from the lab side so far

- The lab runs **ROES Server** (holds the orders) and the **ROES Template
  tool** (changes what the website editor shows: products, options, prices).
  Both are applications, not shortcuts to folders.
- Orders name a print queue, `Noritsu_Printing_Luster_1`, so something picks up
  web orders and feeds the Noritsu printer queues.
- The ROES config points at `nicholsphotolab.website/neos/NicholsRW_Overrides.css`,
  which is dead (500 error).
- ROES Web Start was run on the dev Mac in July 2025 (trace only; app no longer
  installed, nothing readable in it).

### Next steps, in order (small, read-only; change nothing)

1. [ ] **ROES Server, read-only look.** Open its own window (do not restart or
   close it; it holds live orders). Check About, Settings/Preferences and
   Server/Network screens. Record: version number, address or port, the folder
   where orders or data are stored, and the config/site name (expected
   `NicholsRW`). Leave out passwords and keys.
2. [ ] **ROES Template tool, read-only look.** Does it show the `NicholsRW`
   catalog? Is there a publish or upload-to-web action, and where does it send
   things? Record the version and any server address. Do not publish.
3. [ ] **Which ROES server does the website use?** The test page uses SoftWorks'
   test server. Find whether a production server exists (address, who hosts it).
4. [ ] **Web host for `nicholsphotolab.website`.** Who hosts it, and is there a
   `/neos` folder (old ROES override files)?
5. [ ] **ROES admin login.** Find where the `NicholsRW` config, allowed domains
   and API key are managed, and whose email it is under. Record where the login
   is stored, not the login.
6. [ ] **Paperwork.** Search email for SoftWorks, ROES, Noritsu: license, support
   contact, invoices.
7. [ ] **Printer side.** On the production PC, find the software that feeds the
   Noritsu queues and any watched (hot) folders.

### Questions the answers should settle

- Does the production site's domain need to be allowed (CORS) in ROES, and is
  the API key tied to a domain?
- Where are customer photos uploaded and stored, how does an order reach the
  lab, and does payment go through ROES or through our own order form?
- Do the production catalog and prices match the live site? The test config's
  prices differ (for example Gatorfoam $3.74 on test against $4.35 live).
- What do `zipkey`, `templateaccesspw` and `zathras` (values the browser
  receives in the ROES launch response) grant? They look like secrets.

### Decisions still open

- Does ROES replace the existing order flow (`ORDER_URL`, `CartDrawer`,
  `OrderForm`) or sit behind "Order prints" and hand off to it?
- Real route for the ordering pages (replaces `/roes-test`), plus `routeMeta.ts`
  entries so it gets a title and is handled by prerender.

### Rules for whoever continues (from `AGENTS.md`)

- Do not start a dev or preview server (the maintainer runs port 3001); do not
  run `npm run build` while it runs. Use `npm run typecheck`.
- Do not `git commit` unless asked. Keep keys out of tracked files.
- Product code changes need a spec, wave admission and a passed Prepare. Notes
  like this and doc edits under `docs/` do not.
- Not yet tested: real iPhone/Safari, pinch-zoom on phones, tablets over 700px
  wide, and multi-photo layouts.
