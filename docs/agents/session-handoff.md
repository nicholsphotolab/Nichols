# Session Handoff

Owner: Engineering
Status: active
Last verified: 2026-12-19

Film Orbit Hero (`06bt5`) is paused by operator request to prioritize the ROES Chrome extension. Resume delivery review in the roes-handoff checkout. The operator approved both Safari layouts and deferred ABC Areal. Independent reviewers confirmed the photo-spacing and gallery-publication repairs. The readiness checks and repair reviews ran before the paused wave was formally reopened for review. All changes remain uncommitted.

Keep AC-5, AC-7 and AC-11 open until the remaining browser, timing and deployment checks are verified or explicitly deferred. The dev server must be stopped before a build. Keep the separate site-rebuild checkout in sync before relying on these results there. Operator signoff and closure remain pending.

Proposed memory for future checks: verify decoded image dimensions and response type on cold starts. Vite returned HTML with HTTP 200 for every orbit image until restart.

## Operator waivers

- The operator waived readiness only for removing the main-site cart and
  displaying live, plain-text film and video estimates. The ROES print cart
  and checkout are outside this waiver.

- 2026-12-04: the operator waived the stage gate (spec, wave, readiness) for two
  fixes only: (1) the ABC Areal font change (licensed WOFF2, preload, old TTF out
  of `public/`) and (2) the film hero briefly loading a desktop photo on phones.
  The waiver covers no other code changes.

- Operator waived the stage gate (spec, wave, readiness) for the /library page
  (src/library/, plus the route, build and routeMeta edits it needs): the two
  pasted patches, applied to the working tree without a commit. No other code
  changes are covered.

- Operator waived the stage gate for one CSS consolidation: five shared patterns
  moved from identical rules in several `.module.css` files into `src/globals.css`
  (uppercase label text, 24px uppercase heading, red primary button, black rule,
  SVG fill). No other changes are covered.

- Operator waived the stage gate for one library change: the /library page is
  split into tabs named after the CSS folders (Global, Film, Video, Passport,
  FAQ, Quote, Order, Home, Components, ROES) in src/library/. No other changes
  are covered.

- Operator waived the stage gate for one card change: the "More at the lab" cross-sell
  cards now use the same card as the film and video product grids (shared
  `components/page/ProductCard`), with a bracketed tag and no hover arrow or underline.
  No other changes are covered.

- Operator waived the stage gate for one menu fix: the home-page hero logo is hidden
  while the mobile/desktop menu is open (HeroLogo.module.css, html[data-menu-open]).
  No other changes are covered.

- Operator waived the stage gate for one menu change: the photo stack
  (MenuPhotoStack) is removed from the menu, along with its hover state and
  styles. No other changes are covered.

- 2026-12-17: the operator waived the stage gate (spec, wave, readiness),
  after the fact, for the nav and film-hero changes already committed in
  `937d208` and `ec3ed54`. They were made without a spec or wave because the
  agent session ran from a worktree without the Wavefoundry setup, so the
  edit hooks did not run either. Covered:
  (1) `937d208`: the film hero's Pause/Play control removed
  (FilmOrbitHero.tsx / .module.css); reduced motion still starts the orbit still.
  (2) `ec3ed54`: desktop (>900px) page links FILM / PRINTS / VIDEO / PASSPORT
  in place of MENU, tightened between 901 and 1100px; phones and tablets get
  MENU / centred logo / CART, with CART always shown as plain text sharing
  MENU's `.nav-control` / `.nav-label` style and the logo nudged
  (`--nav-logo-w` / `--nav-logo-shift` in globals.css) for equal gaps; the
  home hero logo docks to the same spot; desktop keeps the boxed cart chip;
  the logo stays above the open menu; widening past 900px closes the menu;
  the /library cart note updated to match.
  No other changes are covered.

- 2026-12-17: the operator waived the stage gate (spec, wave, readiness),
  after the fact, for the library change already committed in `82b59d5`.
  It was made without a spec or wave, at the operator's direct request in
  an agent session that ran from a worktree without the Wavefoundry setup.
  Covered: the DX edge code specimen (DxSpecimen) removed from the /library
  Components tab, with its `.dxRow` style (LibraryComponents.tsx,
  LibraryPage.module.css), and "DX edge codes" dropped from the Caption 12
  use note (libraryTokens.ts). `DxEdgeCode.tsx` and `src/lib/dxCode.ts` are
  left in place, now unused. No other changes are covered.

## Current Session

**Active wave:** `06bt5`
The next wave is `06ccz roes-test-page`, in preparation.
