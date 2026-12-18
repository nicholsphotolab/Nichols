# Session Handoff

Owner: Engineering
Status: active
Last verified: 2026-12-04

No paused work.

## Operator waivers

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
