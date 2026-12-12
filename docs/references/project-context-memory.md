# Project Context Memory

Owner: Engineering
Status: active
Last verified: 2026-12-11

Refreshable snapshot; update when the facts change.

- Verify with `npm run typecheck`, `npm test` and `npm run lint`.
- The maintainer runs the dev server on port 3001. Do not start another, and do not run `npm run build` while it is running.
- Film photos are picked up from `public/FILM/` by `scripts/generateStaticData.ts`, which also makes the resized orbit-hero copies in `public/orbit/` (generated, gitignored) with `sharp`.
- ABC Areal font files are licensed and must stay out of the public repository.
- `/prints` and `/about` are linked in navigation but have no route.
