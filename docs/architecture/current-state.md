# Current State

Owner: Engineering
Status: active
Last verified: 2026-12-11

## Topology

Build time: `scripts/generateStaticData.ts` scans `public/FILM/` and makes resized orbit photos in `public/orbit/` with `sharp` (once per Vite build; a failure stops the build); `scripts/build.mjs` builds the client and SSR bundles and writes one HTML file per route to `out/`, plus `404.html`, `sitemap.xml` and `robots.txt`. Runtime: the browser hydrates that HTML.

## Risks

- `/prints` and `/about` are linked in `NAV_ITEMS` but have no route.
- Two hosts with different base paths.
- `sharp` is a native dependency; `package-lock.json` must keep the Linux binaries (`@img/sharp-linux-x64`) for the deploy workflow's `npm ci`.
- CI deploys without running tests or lint.

## Open questions

- `QUOTE_EMAIL` in `src/lib/site.ts` is marked as needing confirmation before launch.
- The Network Solutions upload process is manual and was not verified.

## How verified

Read `vite.config.ts`, `scripts/`, `src/App.tsx`, `src/main.tsx`, `src/RootLayout.tsx`, `src/order/orderDraft.ts`, `src/lib/site.ts`, `.github/workflows/deploy.yml`.
