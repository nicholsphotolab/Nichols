# Repository Index

Owner: Engineering
Status: active
Last verified: 2026-12-11

Static marketing and ordering site for Nichols Photo Lab, built with Vite, React 19, React Router and TypeScript.

## Module: src/components

**Purpose:** Site chrome, shared page sections and the configurator frame.
**Entry points:** layout/Nav, layout/Footer, page/PageHero, configurator/ConfiguratorLayout.
**Key dependencies:** src/lib, src/globals.css.

## Module: src/film and src/video

**Purpose:** Product landing pages, configurators, data and pricing.
**Entry points:** FilmPage, FilmStockPage, VideoPage, VideoCategoryPage.
**Key dependencies:** src/components, src/order, src/lib.

## Module: src/order

**Purpose:** Cart, saved draft and printable order sheet.
**Entry points:** OrderProvider, CartDrawer, OrderForm.
**Key dependencies:** film and video pricing modules.

## Module: src/home, src/faq, src/passport, src/quote

**Purpose:** Remaining pages.
**Entry points:** HomePage, FaqPage, PassportPage, QuotePage.
**Key dependencies:** src/components, src/lib.

## Module: src/lib

**Purpose:** Shared helpers and hooks.
**Entry points:** basePath, site, urlState, useModalFocus, useScrollRestoration, dxCode.
**Key dependencies:** React.

## Module: scripts

**Purpose:** Static data generation and prerendered build.
**Entry points:** build.mjs, generateStaticData.ts.
**Key dependencies:** vite, sharp, src/entry-server.tsx, public/FILM (reads), public/orbit (writes).

### Generated structural areas (from the codebase map)

<!-- wave:repo-index-modules begin --><!-- wave:repo-index-modules end -->

## Toolchain

- npm scripts: `dev` (port 3001), `build`, `typecheck`, `test`, `lint`, `serve`
- CI: `.github/workflows/deploy.yml` (Node 22, push to `main`, GitHub Pages). It runs the build only, not tests or lint.
- Existing docs kept in place: `README.md`, `TODO.md`, `.impeccable.md`, `.claude/agents/`

## Architecture handoff

- **Deployable unit:** static `out/` directory from `npm run build`.
- **Edges:** external ordering link and maps/Instagram links (`src/lib/site.ts`, `src/film/photoCredits.ts`); `mailto:` for quotes.
- **Shared state:** order context in `src/order/OrderProvider.tsx`; `localStorage` draft; scroll positions in `sessionStorage`.
- **Sensitivity:** no secrets, accounts or payments found; customer contact fields are used only for printing.
- **Hotspots:** `src/globals.css`, `src/App.tsx`, `src/routeMeta.ts`, `src/order/`.
- **Parallel-safe:** film, video, faq, passport and quote folders.
- **Known gaps:** `/prints` and `/about` are linked in `NAV_ITEMS` but have no route; `.claude/agents/` and `TODO.md` still describe the earlier Next.js layout.
