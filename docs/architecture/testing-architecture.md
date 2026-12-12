# Testing Architecture

Owner: Engineering
Status: active
Last verified: 2026-12-11

- Unit: `node --test` on `src/**/*.test.ts` (`src/lib/dxCode.test.ts`, `src/film/orbitPhotos.test.ts`, `src/film/photoCredits.test.ts`).
- Static: `npm run typecheck`, `npm run lint`.
- No integration or browser tests; UI is checked manually.
- CI runs `npm run build` only (which includes the type check); `npm test` is not run in CI.
- Minimum bar for cross-module changes: typecheck, tests, lint and a manual check of affected pages at desktop and 700px widths with keyboard.
