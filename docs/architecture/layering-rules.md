# Layering Rules

Owner: Engineering
Status: active
Last verified: 2026-12-11

Rules are by convention and review; no import lint enforces them.

- Pages may import components, lib and order. Keep `src/lib` free of page imports.
- Product data files are the single source for prices and options.

## Boundary invariants

| Edge | Invariant |
| --- | --- |
| Prerender to hydration | Server and first client render must match; read browser storage only in effects and handlers. Route-level solid-nav state comes from `solidNav` in `src/routeMeta.ts`, written onto `<html>` by `scripts/build.mjs`; the nav bar's own `data-scrolled` is rendered from the `solid` prop |
| Draft storage | Selections only; prices recomputed; invalid or old-version drafts discarded |
| Build to host | Asset URLs respect the base path |
| Photo filenames | `stock_process_format`, as parsed by `generateStaticData.ts` for the orbit list; the list is committed, the resized copies in `public/orbit/` are not |
