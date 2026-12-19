# Film page orbit hero

Spec ID: `06awh-enh film-orbit-hero`
Spec Status: `active`
Owner: Engineering
Status: active
Last verified: 2026-12-19
Wave: 06bt5 film-orbit-hero

## Rationale

The /film hero is a full-bleed slideshow of six desktop (four phone) photos under a 20% black wash, with a black strip of stock, process, format and DX edge code along the bottom. It shows a handful of customer photos one at a time. The operator prototyped a different hero (`docs/prototypes/film-orbit/index.html`, approved 2026-12-11): the FILM wordmark, description and a pricing button on paper-white, with every distinct film photo the lab has circling it on three rings. The prototype shows the whole range of work at once, and the page's job (get a first-timer to the prices) gets a button of its own. This spec turns that approved prototype into the real hero.

## Product Intent

Visitors to /film, first-timers and regulars alike on phones and desktops, see the breadth of film the lab develops the moment the page loads, read what the lab promises in the large FILM wordmark and description, and have one obvious control that takes them to the Film Development & Scans prices. Before: one photo at a time and a "Learn more" button that only draws on phones. After: all 25 distinct photos orbit the wordmark and the pricing button is on every screen size. Boundaries: only the film hero changes; the page below it, the nav bar's design and the other pages' heroes are untouched.

First outcome worth delivering alone: the orbit hero with the pricing button, replacing the slideshow (AC-1 to AC-6, AC-8). Performance (AC-7, AC-11, AC-12) ships with it, since 25 photos at current file sizes (1.3-2.6MB each) are not acceptable on mobile.

## Requirements

### Photos and build

1. **Photo set, derived by rule.** The orbit shows every distinct photo under `public/FILM/` (the desktop hero photos, `mobile/`, and `gallery/**` below the stock folders' own root). Photos are distinct by file content: of byte-identical copies, the one first in code-unit (plain byte) order of its POSIX path relative to `public/FILM/` is kept (so `EKTACHROME…` and `FUJIFILM…` sort before `gallery/…` and `mobile/…`); a re-encoded copy counts as a different photo. Files that sit directly in a `public/FILM/gallery/<stock>/` folder are product shots, not film shots, and are excluded. Only image files count (`.webp`, `.jpg`, `.jpeg`, `.png`); `.gitkeep` and other files are ignored. Adding or removing a photo needs no code edit. Today this yields 25 photos (30 image files, 5 byte-identical pairs).
2. **A pure picker.** The choosing of photos (exclusion, content de-duplication, order) is a pure function in `src/film/orbitPhotos.ts` that takes a list of `{ path, hash }` and returns the ordered list; the generator does the file reading and hashing and calls it. A photo is black-and-white when its path has a `bw` folder segment (any case) or a `BW` or `B&W` filename token. The order is deterministic and spreads black-and-white photos through the list: no two B&W photos sit next to each other or three apart, and the last and first photo of a ring count as neighbours (rings take every third photo, so the wrap pairs such as indices 24 and 0 are included), while the counts allow (5 of 25 today). `orbitPhotos.ts` and `photoCredits.ts` use only erasable TypeScript (no enums or parameter properties) and import only with explicit `.ts` extensions, with no `@/` alias, JSON or CSS, because `node --test` loads them directly (as `src/lib/dxCode.test.ts` does).
3. **Generated list.** `scripts/generateStaticData.ts` writes `src/data/generated/filmOrbitPhotos.json`, committed like `filmGalleries.json`. Each entry has the fields of today's `HeroSlide` (`src`, `stock`, `process`, `format`, parsed by the existing filename rules, empty when not parseable) plus `width` and `height` of the resized copy. The file is a flat array in picker order; a photo the B&W rule marks black-and-white has `process` set to `B&W` even when its filename carries no process token. The generator writes the file only when its content changed. `FilmPage.tsx` imports it and passes it to the hero as a prop, as it does today with the slide data. The tracked `src/data/generated/filmHeroSlides.json` and the hero-slide generation are deleted. The stock field is kept so a later credits feature can look credits up.
4. **Resized copies.** `sharp` (a new dev dependency) makes a copy of each photo: EXIF-rotated, long edge at most 800px, WebP at a fixed quality, named by a hash of the source's content plus the resize settings (edge, format, quality) and written to `public/orbit/` (not committed; added to `.gitignore`). Each copy is written under a temporary name and renamed, so a killed run never leaves a truncated file that later runs treat as valid. A copy that already exists is skipped; copies no longer referenced by the list are deleted, and only files matching the generator's own name pattern (`<hash>.webp` and its temporary name `<hash>.webp.tmp`) are ever deleted, so stale temporary files from a killed run are pruned too and never ship. Each entry's `src` is the copy's root-relative path. `src/film/FilmOrbitHero.tsx` runs it through `withBasePath` so it carries `/Nichols/` on the GitHub Pages build. The originals under `public/FILM/` stay as they are; other pages keep using them.
5. **Generator control flow.** `generateStaticData` becomes asynchronous. One shared single-flight queue serves `buildStart`, the first `configureServer` run and the watcher (Vite runs both of the first two at dev start): only one run is ever active, and requests that arrive during a run cause one further run. `buildStart` and the first `configureServer` run are awaited; watcher rejections are caught and logged. The watcher keeps watching only `public/FILM/` (compared with a trailing path separator), so `public/orbit/` is never watched. A reload is sent only after a run completes. `scripts/build.mjs` builds twice (client, then SSR), so the generator runs twice per build; the second run must change nothing.
6. **Failure stops the run.** If a photo cannot be read or resized, or `sharp` cannot load (it is imported dynamically so this gives a descriptive error rather than an opaque config-load failure), generation at dev-server start and at build stops with a non-zero exit and an error that names the file or cause. No original photo is ever used in place of a missing copy. After the server is up, a failure in a later watcher-triggered run is logged as an error, keeps the last good output, and leaves the server running.

### The hero

7. **Rings.** Preserve upright photos, order, speed, phase, direction, layering and motion preferences. Keep phone ellipses. Above PHONE_QUERY use concentric circles centered on the combined title, description and pricing link bounds, excluding wrapper padding. Enclose those bounds with half their diagonal, then add 40 CSS px and the largest inner photo half-diagonal to obtain the inner radius. Add 180px then 220px for successive rings, increasing only if needed for the same clearance. Recompute on stage or content resize including font fit. Offscreen arcs are expected.
8. **Phone and desktop sizing.** Keep PHONE_QUERY from src/lib/media.ts, phone ring geometry, aspect ratios and title sizing. Through 700 CSS px, long edges are 133, 168 and 203 CSS px multiplied by 0.9 × stage width / 390. Above 700, multiply the entire original desktop result by 1.25, including its minimum. Original edges are the greater of 133/168/203 px respectively and 10/12.5/15 percent respectively of min(stage width, 1.4 × stage height). The two formulas are independent. The former cross-breakpoint photo minimum is superseded for this preview.
9. **Wordmark and description.** FILM is 24vw at 700px and below and `clamp(168px, 13.89vw, 260px)` above. The description is three fixed lines ("We carefully develop your film the way it" / "deserves, so every frame comes back as" / "rich as the moment you shot it.", centered, not justified) whose font size is computed so the widest line spans exactly the painted edges of the F and the M. The size is re-computed when the font loads and when the window resizes. Until then the CSS supplies a fallback size close to the fitted one, so there is no large layout jump.
10. **Pricing button.** A plain link (`<a href="#film-services">`, not a router link) labelled "View Pricing" sits under the description, on every screen size: paper-white fill, 1px black outline, black uppercase label (the site's 16px button type), inverting to black fill on hover where hover exists, red focus ring. The target `#film-services` already exists on the page and clears the fixed nav.
11. **Motion control.** Show no Pause or Play control. Run the orbit only when reduced motion is off. React to live preference changes in both directions. Keep photos visible when still. Stop scheduling orbit frames while reduced motion is enabled, the tab is hidden or the hero is unmounted.
12. **Accessibility.** The h1 is "Film". The photos are decorative (empty alt, hidden from assistive tech). Document order is heading, description, then the pricing link.
13. **Prerender and hydration.** The static HTML carries the h1, description, and pricing link from build-time data and no frame images or positions; frames are added after mount. `window`, `matchMedia`, `ResizeObserver`, canvas text measurement, `document.fonts` and `requestAnimationFrame` are used only inside effects. Effects clean up (cancel the animation frame, disconnect the observer, remove listeners, ignore a font callback that arrives after unmount) and tolerate React 19 StrictMode's double run.

### Nav, credits, removal

14. **Nav.** The film page renders `<Nav activeHref="/film" solid />`: the solid paper-white bar from the top with black ink, because the hero is light, and that state is already present in the prerendered HTML so the first paint is right. Two signals drive the solid look and both must be in the static HTML together: the bar's `data-scrolled="true"` (rendered by `NavBar.tsx` from the `solid` prop, identically on server and client, and rendered for non-solid pages as nothing at all, so hydration does not warn) and `data-nav-scrolled="true"` on the `<html>` tag (which colors the brand, MENU, cart chip and hero logo). The `<html>` attribute comes from an optional `solidNav` field in `src/routeMeta.ts`, true for every route whose page passes `solid` to `Nav`: `/film`, `/film/<stock>`, `/video/<category>` and the not-found page. `render()` returns it and `scripts/build.mjs` writes it onto the `<html>` start tag through one helper used by both `writePage` and the separate 404 write. Because the bar attribute and the `<html>` attribute then arrive together on all four route families, no solid page can paint half-solid; after hydration nothing changes (the existing effect still resets the `<html>` attribute when the visitor navigates client-side to a non-solid page, and stays as is). Non-solid pages emit neither attribute. Nothing about the nav's own design changes.
15. **Credits stay in the code base.** `DEFAULT_CREDIT`, `CREDITS_BY_STOCK` and `creditFor` move from `FilmHero.tsx` to `src/film/photoCredits.ts` with the same values and behavior, now exported (`creditFor` returns `{ handle, href }`), before `FilmHero.tsx` is deleted. Nothing on the page renders them in this change.
16. **Removal.** The slideshow hero and its strip (stock, process, format, DX edge code, pause and arrows) are removed and the phone credit lines no longer display. `FilmPage.tsx` no longer reads the hero-slide data. Comments that name the hero slideshow in `scripts/generateStaticData.ts`, `vite.config.ts` and `FilmPage.tsx` are updated.

## Scope

**Problem statement:** The film hero shows a few photos one at a time and hides its pricing path behind a phone-only "Learn more"; the approved prototype replaces it.

**In scope:**

- New `FilmOrbitHero` component and CSS module, ported from the prototype.
- `src/film/orbitPhotos.ts` (pure picker) with a test; `src/film/photoCredits.ts` with a test.
- `scripts/generateStaticData.ts` and `vite.config.ts`: the async generator, `sharp` resizing, orbit list, watcher serialization.
- `package.json` and `package-lock.json` (new `sharp` dev dependency; the lockfile must contain the Linux binaries), `.gitignore` (`/public/orbit/`).
- `FilmPage.tsx`: new hero, `<Nav activeHref="/film" solid />`.
- Prerender of the solid nav state for every solid-nav route family (`/film`, `/film/<stock>`, `/video/<category>`, 404): `NavBar.tsx`, `src/routeMeta.ts` (optional `solidNav` field and its header comment), `src/entry-server.tsx`, `scripts/build.mjs` (one helper for `writePage` and the 404 write) and, if the `<html>` tag needs a placeholder, `index.html` (Requirement 14).
- Delete `FilmHero.tsx`, `FilmHero.module.css`, `src/data/generated/filmHeroSlides.json`.
- Docs: every document named under Affected Docs below.

**Out of scope:**

- The Film Development & Scans grid, process steps and every other section of /film: unchanged. The prototype's copy of the grid was only a visual reference.
- Nav bar design changes. The prototype's nav is a faithful copy; this change only makes its solid state present in the prerender.
- `PageHero`, `HeroSlides` and `useHeroSlideshow`: still used by the video, passport and FAQ pages.
- `DxEdgeCode.tsx`, `dxCode.ts` and its test: only the removed hero used the first two. Left in place; removing them is a follow-up (a new change if wanted).
- Open menu panel, cart drawer, footer.
- Showing photographer credits anywhere on /film: the data is kept (Requirement 15) but not rendered. The operator plans another feature that may use it.
- Credit data for gallery photos: none exists today (the old strip credited only the desktop and phone hero sets).

## Acceptance Criteria

- [x] AC-1: The pure picker in `src/film/orbitPhotos.ts` has a test (run by `npm test`) over fixture input showing: of two same-hash files the first in sorted path order is kept; a new hash adds one photo; a file directly in a `gallery/<stock>/` folder is excluded; the order is deterministic and no two B&W photos are adjacent when counts allow. Run over the real tree, the generator writes a flat array of 25 entries to `src/data/generated/filmOrbitPhotos.json` (`jq length` is 25). These tests run by `npm test` on the maintainer's machine; the deploy workflow does not run `npm test`. Fails if the list is hand-written, counts duplicates, or the exclusion is not implemented (the fixture, not the real tree, exercises it).
- [x] AC-2: At 1440x900, 768x1024 and 390x844, frames paint below the wordmark, description and button, and those three never overlap each other. Measure untransformed frame long edges in the browser within 0.5px of R8 at 390 (119.7/151.2/182.7), 700, 701, 768, 1440×900 (166.25/210/253.75) and 1920×1080 (189/236.25/283.5). Check both sides during resize. Check desktop frame centers at distinct angles for constant per-ring distance within 0.5px of R7 after resizing. Verify phone ellipses persist. Photo overlap and viewport clipping are accepted.
- [~] AC-3: With ABC Areal loaded, at 1440 and 1024 wide the description's widest line starts and ends within 2px of the F's left ink edge and the M's right ink edge (measured from DOM line rectangles against the wordmark's ink bounds), in three centered, non-justified lines. At 700px wide and below the description is fitted to the wordmark the same way.
  *Status: Deferred by the operator on 2026-12-19 because the licensed ABC Areal file is unavailable. Safari review used the fallback preview. Recheck ink alignment with the licensed font before claiming a match.*
- [x] AC-4: "View Pricing" is a keyboard-focusable `<a href="#film-services">`; activating it lands with the Film Development & Scans heading fully below the nav bar; hover (pointer devices) inverts it; focus shows the red ring; label contrast is at least 4.5:1.
- [ ] AC-5: (a) The string `render("/film")` returns contains the nav bar with `data-scrolled="true"` and the route's `solidNav` is true; the same holds for a `/film/<stock>` route, a `/video/<category>` route and the not-found render; (b) the built `out/film/index.html`, one built `/film/<stock>` page, one built `/video/<category>` page and `out/404.html` each have an `<html>` tag with `data-nav-scrolled="true"` before any script, while a non-solid page's built HTML (for example `/faq`) has neither that attribute nor `data-scrolled` on its bar; (c) on first load of /film there is no hydration warning in the console and `data-scrolled` and `data-nav-scrolled` have the same values before and after hydration; (d) at scroll position 0, MENU, logo and cart chip are black on the paper-white bar and ORDER PRINTS is unchanged (red), on /film and on one other solid page. (b) needs a build, so it is run by the maintainer or CI. The dev server has no prerender, so it shows only the post-hydration state and is not evidence for first paint. Fails if any nav item renders white on a paper-white bar at first paint on any route family.
- [x] AC-6: At 390 and 1440 wide, no Pause/Play control is present. Verify movement by default, still photos on initial reduced motion, and live stopping and resuming when the preference changes. Verify no orbit animation callbacks while reduced, hidden or unmounted.
- [ ] AC-7: Every image the orbit requests has a long edge of at most 800px (network panel at 390 and 1440 wide), none of the 25 originals under `public/FILM/` is requested by the hero, and the total bytes of all orbit images requested by the time the page's load event fires are recorded in the Progress Log against today's slideshow set. On a build with the GitHub Pages base (`/Nichols/`), every orbit image URL starts with `/Nichols/orbit/`; that check is run by CI or the maintainer because a build cannot run while the dev server is up. The dev-server check is repeated from a clean state (`public/orbit/` deleted, then the server started) and shows no 404 for any orbit image. Fails if originals of 1.3-2.6MB are loaded or any URL 404s.
- [x] AC-8: The slideshow hero and its strip are gone: no import of `FilmHero` or `filmHeroSlides` remains, `src/data/generated/filmHeroSlides.json` is deleted, and `npm run typecheck` and `npm run lint` show no new errors or warnings against today's baseline (typecheck clean; lint 0 errors, 2 existing warnings). The prerendered /film HTML contains the h1, the description, the "View Pricing" link and no frame `<img>` or frame position style; `render("/film")` completes without throwing. Because `npm run build` cannot run while the maintainer's dev server is up, the prerender check is run by the maintainer or CI and recorded.
- [x] AC-9: The maintainer views /film on the dev server at phone and desktop widths and in Safari, and confirms it matches R8 for frame sizes and the approved prototype for title size, description fit and nav. The dev server shows only the post-hydration nav; first paint is checked on the built output (AC-5). Recorded in the Progress Log.
- [x] AC-10: `src/film/photoCredits.ts` exports `DEFAULT_CREDIT`, `CREDITS_BY_STOCK` and `creditFor` with the same values and behavior as the working-tree `FilmHero.tsx` before the move, shown by a test run by `npm test`: `creditFor("Ilford HP5 Plus 400", fallback).handle` is `@_haycreates`, an unlisted stock returns the fallback handle, and both carry the Instagram `href`. The module remains after `FilmHero.tsx` is deleted.
- [ ] AC-11: Checked locally before merge: `package-lock.json` contains the `@img/sharp-linux-x64` entries (checked with `grep`); copies are named by content-plus-settings hash; a copy whose source photo was removed is deleted on the next run; the second `buildStart` of a build and a dev-server restart with unchanged photos re-encode nothing (the generator's log reports zero new copies, with the shared queue ensuring only one run is active). Shown only by the deploy workflow's CI run after merge (this machine runs Node 24): a clean `npm ci` on Node 22 followed by the generator succeeds.
- [x] AC-12: With an unreadable or corrupt image temporarily placed under `public/FILM/`, generation at dev-server start and at build exits non-zero with a message naming that file, and no original photo appears in the list in its place; with `sharp` unloadable the message names `sharp`. Run by the implementer with a throwaway file.

## Tasks

- [x] Apply desktop circles and 10% smaller phone frames. Measure AC-2 after resize.

- [x] Apply revised R8 lengths in FilmOrbitHero.tsx and verify AC-2 measurements and stacking.

- [x] Add `src/film/orbitPhotos.ts` (pure picker) and its test; wire `FilmPage.tsx`'s data import to `filmOrbitPhotos.json`.
- [x] Move `DEFAULT_CREDIT`, `CREDITS_BY_STOCK` and `creditFor` into `src/film/photoCredits.ts`, exporting them; add the test.
- [x] Add `sharp` as a dev dependency, regenerate `package-lock.json` and confirm the Linux binary entries; add `/public/orbit/` to `.gitignore`.
- [x] Make the generator asynchronous: scan, hash, call the picker, resize with `sharp`, write hash-named copies to `public/orbit/`, prune orphans, write `filmOrbitPhotos.json`; remove the hero-slide generation and delete `filmHeroSlides.json`.
- [x] Update `staticDataPlugin` in `vite.config.ts`: one shared single-flight queue for `buildStart`, the first `configureServer` run and the watcher; await the first two; catch and log watcher rejections; reload after completion; keep the watcher on `public/FILM/` only.
- [x] Build `src/film/FilmOrbitHero.tsx` and `FilmOrbitHero.module.css` from the prototype: three rings, phone ring set via `PHONE_QUERY`, frame-size floors above 700px, an animation loop with a clamped time step that stops when paused or hidden, resize handling, Pause/Play, reduced-motion default and live change, mount-only frames.
- [x] Remove the corner control and follow the live reduced-motion preference in both directions.
- [x] Port the wordmark and description fit (canvas measure of the F and M ink, `document.fonts.ready`, resize, CSS fallback size) and the three fixed description lines.
- [x] Port the "View Pricing" link with the site's button styles.
- [x] Put the solid nav state in the prerender: `NavBar.tsx` bar attribute from the `solid` prop; optional `solidNav` in `src/routeMeta.ts` for `/film`, `/film/<stock>`, `/video/<category>` and the not-found meta (`NOT_FOUND_META`, which also covers unknown slugs and `/__not_found__`); `render()` returns it; `scripts/build.mjs` writes it onto the `<html>` start tag for the page and the 404 write; `FilmPage.tsx` keeps `activeHref="/film"`.
- [x] Switch `FilmPage.tsx` to the new hero with `<Nav activeHref="/film" solid />`; delete `FilmHero.tsx` and `FilmHero.module.css`; update the stale comments.
- [x] Update docs named under Affected Docs, and bump their `Last verified` dates.
- [ ] Verify AC-1 to AC-12 and record results in the Progress Log.

## Agent Execution Graph

The picker, credits module and dependency can proceed first and in parallel; the generator needs the picker; the component needs the list's shape. The nav prerender work is independent. Verification waits for everything.

| Workstream | Owner | Depends On | Notes |
| --- | --- | --- | --- |
| Picker + test, credits module + test, `sharp` + lockfile | implementer | — | `src/film/orbitPhotos.ts`, `src/film/photoCredits.ts`, `package.json` |
| Async generator, plugin changes, list JSON, deletions | implementer | picker, `sharp` | `scripts/generateStaticData.ts`, `vite.config.ts` |
| `FilmOrbitHero` component + CSS | frontend-developer | list shape (src, width, height, stock, process, format) | port from prototype |
| Solid nav in the prerender | frontend-developer | — | `NavBar.tsx`, `routeMeta.ts`, `entry-server.tsx`, `scripts/build.mjs` |
| `FilmPage` switch, doc updates | implementer | component, generator | `FilmPage.tsx` has one write owner: this lane; the component lane hands over the hero's props |
| Verification (AC-1 to AC-12) | qa-reviewer | all above | maintainer does AC-7 (Pages base), AC-8 prerender and AC-9 |

Builder lanes: `frontend-developer` for the component and the nav prerender; generic `implementer` for the rest. Domain skills needed: CSS Modules, React 19 effects, animation frames, canvas text metrics, Node `sharp` and hashing, Vite plugin hooks, React SSR hydration.

## Serialization Points

**Review targets (repo-relative paths):**

- `src/film/FilmOrbitHero.tsx`
- `src/film/FilmOrbitHero.module.css`
- `src/film/FilmPage.tsx`
- `src/film/FilmHero.tsx`
- `src/film/FilmHero.module.css`
- `src/film/orbitPhotos.ts`
- `src/film/orbitPhotos.test.ts`
- `src/film/photoCredits.ts`
- `src/film/photoCredits.test.ts`
- `src/components/layout/NavBar.tsx`
- `src/routeMeta.ts`
- `src/entry-server.tsx`
- `scripts/build.mjs`
- `scripts/generateStaticData.ts`
- `vite.config.ts`
- `package.json`
- `package-lock.json`
- `src/data/generated/filmOrbitPhotos.json`
- `src/data/generated/filmHeroSlides.json`
- `docs/repo-index.md`
- `docs/repo-profile.json`
- `docs/PERFORMANCE.md`
- `docs/ARCHITECTURE.md`
- `docs/references/project-context-memory.md`
- `docs/design-system/design-language.md`
- `docs/architecture/contracts/index.md`
- `docs/architecture/layering-rules.md`
- `docs/architecture/performance-budget.md`
- `docs/architecture/current-state.md`
- `docs/architecture/data-and-control-flow.md`
- `docs/architecture/testing-architecture.md`

Single write owner for `scripts/generateStaticData.ts`, `vite.config.ts`, `package.json` and `src/film/FilmPage.tsx` (implementer lane), and for `src/components/layout/NavBar.tsx`, `src/routeMeta.ts`, `src/entry-server.tsx` and `scripts/build.mjs` (nav-prerender lane); review lanes read-only. `.gitignore`, `README.md` and (only if the `<html>` tag needs a placeholder) `index.html` also change; they are root-level files, so they are named here in prose rather than as paths.

## Affected Architecture Docs

- `docs/architecture/contracts/index.md`: the hero photo filename convention line; the convention is no longer parsed for hero slides but still feeds the orbit list's stock, process and format fields.
- `docs/architecture/layering-rules.md`: the "Boundary invariants" row for photo filenames (`stock_process_format` as parsed by `generateStaticData.ts`); and the "Prerender to hydration" row, which gains a note that route-level solid-nav state comes from `routeMeta.ts`.
- `docs/architecture/performance-budget.md`: the line saying images are served as-is and should be resized before adding to `public/` no longer holds for the orbit; add the before and after byte figures once AC-7 records them.
- `docs/architecture/current-state.md`: Topology (build-time `generateStaticData.ts` scan) now includes resizing with `sharp`, which runs once per Vite build; add the dependency and its Linux-binary risk.
- `docs/architecture/data-and-control-flow.md`: step 1 (photos to generated JSON) gains the resize step; state that the orbit list is committed and the resized images are not.
- `docs/architecture/testing-architecture.md` and `docs/repo-profile.json`: both say only `src/lib/dxCode.test.ts` exists; two tests are added, and `npm test` is not run by the deploy workflow.
- `docs/ARCHITECTURE.md` ("update when build steps change"), the header comments of `scripts/build.mjs` and `src/routeMeta.ts`: the `sharp` resize step and `render()` return-contract change.
- `docs/repo-index.md`: the line that names `src/film/FilmHero.tsx` as the Instagram link source now points at `src/film/photoCredits.ts`; the scripts module entry gains `sharp` and `public/orbit`.
- `docs/PERFORMANCE.md`: its hotspot line names the film hero slideshow, which is removed.
- `README.md`: the lines saying images are served as-is, the `data/generated/` entry ("gallery + hero-slide JSON") and the `generateStaticData.ts` entry.
- `docs/references/project-context-memory.md`: add that `public/orbit/` is generated and ignored and that `sharp` is a dependency.
- `docs/design-system/design-language.md`: line 17 says `--hero-type-size` sizes every page hero; correct it (the token sizes only the quote page; page heroes use the 200/1440 title in `PageHero.module.css`; /film's phone title is 24vw).
- No new decision record under `docs/architecture/decisions/`: the choices are recorded in this spec's Decision Log; revisit at close.
- Domain map: N/A, the work stays inside the film module, the static-data script and the shared build entry points (no new cross-domain edge).

## Design Intent

1. **Tokens and patterns:** `--paper-white`, `--black`, `--darkroom-red` (focus ring only), the Areal-led `--font-sans`, `--page-pad`, `--ease-out` from `src/globals.css`. Introduces a new hero layout (orbiting frames around a centered wordmark) and a text block fitted to the wordmark's ink width; neither exists elsewhere. The button reuses the existing outlined-chip hover from the cart (outline fills, label flips).
2. **HIG:** The operator requested browser-only motion control on 2026-12-12. This removes the on-page pause mechanism for continuous movement and leaves a WCAG 2.2.2 accessibility risk.
3. **Departures from the design language:**
   - `.impeccable.md` says "type does the heavy lifting; imagery supports it", and the new hero puts 25 photos around the title. The operator approved this direction in the prototype; the type stays dominant (FILM at 200px at 1440).
   - `design-language.md` line 17 says `--hero-type-size` sizes every page hero, but the token is used only by the quote page; `PageHero.module.css`'s `.title` already uses `calc(100vw * 200 / 1440)` (13.89vw, 200px at 1440), which the new FILM matches at 1440 and scales with through the common desktop range (its 168px floor and 260px cap differ at the extremes). That doc line is therefore already stale and is corrected under Affected Docs. The only real departure is phones: 24vw for FILM (about 94px at 390) against 13.89vw (about 54px) on other pages and 58px on today's film hero.
   - The old hero's dark photo under a white wordmark becomes a light hero with black type; red appears only as the nav's ORDER PRINTS and focus rings, as before.
4. **Promote after closure:** the orbit-ring layout and the ink-fit description if another page adopts them; the phone wordmark scale.
5. **Per-surface deltas:** `docs/design-system/platforms/` is absent. No per-surface delta applies.

## AC Priority

| AC | Priority | Rationale |
| --- | --- | --- |
| AC-1 | required | The photo set is the feature; a hand-written or duplicated list defeats the "all of the shots" intent, and the exclusion rule is only provable with a fixture. |
| AC-2 | required | The ring layout is what the operator approved. |
| AC-3 | important | The ink-aligned description is the operator's stated preference, but the hero works without exact alignment. |
| AC-4 | required | The pricing path is the page's job. |
| AC-5 | required | Without the solid nav state at first paint, white nav text is invisible on the light hero until hydration. |
| AC-6 | required | Moving content for more than five seconds needs a working stop; reduced-motion users must not get motion. |
| AC-7 | required | Mobile-first audience; 25 originals would add roughly 19MB, and a wrong base path 404s every image on Pages. |
| AC-8 | required | Removal, prerender safety and a clean baseline are the change's own hygiene; a prerender throw would fail every route's build. |
| AC-9 | important | The maintainer's visual confirmation, the only check of how it really looks. |
| AC-10 | required | The operator asked for the credit data to be kept for another feature; deleting `FilmHero.tsx` would silently lose it. |
| AC-11 | required | A new dev dependency with a native binary must install and run in the deploy workflow, and the build runs the generator twice. |
| AC-12 | required | The operator decided a failed resize must stop the run; the originals must never silently replace the copies. |

## Progress Log

| Date | Update | Evidence |
| --- | --- | --- |
| 2026-12-11 | Spec drafted from the approved prototype after the operator answered scope (replace old hero entirely; scope is the hero only). | `docs/prototypes/film-orbit/index.html` |
| 2026-12-11 | Operator answered the two open decisions: add an image-resizing dev dependency (`sharp`); keep the photographer credit data in the code base. | Decision Log rows dated 2026-12-11 |
| 2026-12-11 | Wave `06bt5` created, spec admitted, readiness receipt published. Readiness review run by three read-only reviewers (red-team, architecture-reviewer, code-reviewer): all CHANGES NEEDED, two blocking (generated-list commit status and build order; AC-1 untestable). No approvals recorded. | `wf_prepare_wave` dry run and ready |
| 2026-12-11 | Second readiness round (architecture approved; red-team, code-reviewer and docs-contract asked for changes, none blocking). Spec amended: B&W rule and ring-neighbor invariant, sort order, JSON shape, copy naming with settings and atomic writes, single-flight queue, nav mechanism pinned (`solidNav` in `routeMeta.ts`), AC-5 split, wider docs list. | Reports of the four reviewers |
| 2026-12-11 | Operator decided: a failed resize stops the run with an error; the nav's solid state is fixed in the prerender. Spec rewritten to fold in the review findings (new Requirements 2-6, 13, 14; ACs rewritten; AC-12 added; serialization points and docs list completed). Re-review pending. | Decision Log rows dated 2026-12-11 |
| 2026-12-11 | Wave opened; implementation done and checked except what needs a browser or a build. Evidence: `npm test` 18 pass (picker, credits); `npm run typecheck` clean; `npm run lint` 0 errors, same 2 warnings; generator makes 25 copies, 1.7MB against about 19MB of originals, second run 0 new copies; `render()` for /film, a stock page, a video page and the not-found page gives `solidNav` true and a solid bar, other pages neither, /film HTML has h1, description, View Pricing link, Pause button and no frame images; corrupt photo and unloadable `sharp` both exit 1 naming the cause. Not yet checked: AC-2, 3, 4, 6, 7, 9 (browser, maintainer), AC-5(b)(c) and AC-8 full prerender and AC-11 CI (need a build). Gapfill: edits made with shell and file tools because the work was bulk edits across known files. | Command output in this session |
| 2026-12-12 | Readback: Remove the corner control, keep the photos visible, and use the browser motion preference alone. Verify both widths and live changes. The earlier clean-start image failure remains open under AC-7. | Operator direction and local Chrome check (25 HTML responses for WebP URLs, restart restored images). |
| 2026-12-12 | Operator waived readiness only for removing the FilmOrbitHero button and following reduced motion. No other code changes covered. | Operator direction in chat. |
| 2026-12-12 | AC-6 passed in Chrome at 390 and 1440. All 25 photos decoded, no orbit button, still on reduced load, live stop and resume, default motion. Instrumented orbit ticks stayed at zero under reduced motion, simulated hidden state and after client navigation. | 18 tests passed, typecheck clean, lint two existing warnings. AC-7 clean start remains unresolved. |
| 2026-12-19 | Operator approved the prior appearance except photo sizes. Requested a new preview and review before editing. | AC-9 remains open for revised sizing. |
| 2026-12-19 | R8 and AC-2 verified after typed readiness. Typecheck and 18 tests passed. Browser measured 25 frames below non-overlapping copy at viewport widths 390, 700, 701, 768, 1440 and 1920. | With 15px scrollbars, 375 and 685px stages measured 127.885/161.538/195.192 and 233.603/295.077/356.551. A 390px stage measured 133/168/203. Desktop 701 through 1440 measured 166.25/210/253.75 and 1920×1080 measured 189/236.25/283.5. Await Safari feedback. |
| 2026-12-19 | Reopened AC-2 for operator-requested circles and smaller mobile frames. | Previous measurements remain baseline only. |
| 2026-12-19 | R7/R8 preview passed AC-2 after readiness. Typecheck, targeted ESLint and 18 tests passed. | Browser checked all 25 centers and text stacking at 390, 405, 700, 701, 768, 1440 and 1920 widths. Phone ellipses retained with 119.7/151.2/182.7px at 390 usable width. Desktop radius error under 0.1px settled. One rapid resize sample at 768 differed by 69.6px before refit, then two checks passed. Safari approval pending. |
| 2026-12-19 | Operator approved revised phone and desktop previews in Safari. ABC Areal deferred. AC-1 reopened for alternate black-and-white counts. | AC-12 passed in isolated current tree. Vite startup and build exited 1 naming Corrupt_C-41_35MM.webp. Missing sharp named on build exit 1. Clean startup generated 25 copies then zero. |
| 2026-12-19 | Pages-base build prerendered 14 routes and 404. Film title, description and pricing link present without frame markup. Film, film/bw, video/reels and 404 both nav flags present, neither on FAQ. | All 25 WebP copies ≤800px, total 1,724,644 bytes on disk. Prior slide sets at 4ae66a6^ total 4,913,098 desktop and 5,176,949 mobile. Lint has a third warning from independent configurator edits. |
| 2026-12-19 | AC-1 repaired and independently verified across 2,555 feasible combinations through 100 photos. AC-4 keyboard Tab showed 2px red focus, pointer inverted #010101 and #f9f8f4 (over 19:1), Enter reached #film-services at 80px below viewport top. | 19 tests and typecheck passed. AC-7 clean startup at 390 and 1440 loaded all 25 orbit URLs with max 800px. Load-event timing remains unmeasured. Rejected nested gallery image now preserves both JSON files and valid replacement succeeds. |
| 2026-12-19 | AC-8 verified on HEAD plus only wave product changes in isolated source tree. No old imports or slides JSON. npm run typecheck passed, npm run lint matched 0 errors and 2 baseline warnings. Prerender evidence above. | Full workspace has one unrelated unused pushPull in FilmStockConfigurator.tsx. Left intact. AC-11 Linux lock entry present. Repeated build hooks produced 25 then zero new copies. Restart reused existing photos. Independent orphan test passed. Node 22 deployment CI pending. |

## Decision Log

| Date | Decision | Reason | Alternatives |
| --- | --- | --- | --- |
| 2026-12-12 | Remove Pause/Play entirely. | Operator requested browser preference only. | Moving the control or stopping after five seconds was declined. |
| 2026-12-11 | Build a new self-contained `FilmOrbitHero` and leave `PageHero`, `HeroSlides` and `useHeroSlideshow` alone. | Planner default. The video, passport and FAQ pages still use them (census: `PageHero` is imported by `VideoHero.tsx`, `FaqPage.tsx` and `PassportPage.tsx`; `HeroSlides` by `VideoHero.tsx` and `PageHero.tsx`), and the orbit shares none of their layout. Confirmed by the architecture review. | Extend `PageHero` with an orbit mode: would put a second layout and the ring logic into a component three other pages depend on. |
| 2026-12-11 | JS (animation frames) positions the frames, as in the prototype. | Planner default. Three rings with independent speeds, direction and upright frames are simple to position per frame; the prototype already runs this way. | Pure CSS orbit (rotate plus counter-rotate): elliptical rings need non-uniform scaling, which distorts the photos; unverified, so not chosen. |
| 2026-12-11 | The photo list is generated at build time, de-duplicated by file content (first sorted path kept), by a pure function with a test, and committed as `filmOrbitPhotos.json`. | Planner default. Matches how the site already learns about photos and keeps "use all of the shots" true as photos are added. Verified: of the 30 image files under `public/FILM/` (`md5` census, repeated by the red-team and code-reviewer lanes), 5 are byte-identical copies, leaving 25. The list is committed because `npm run build` runs `tsc` before the generator and `FilmPage.tsx` imports it, as with `filmGalleries.json`. | Hand-written list in the component (the prototype's way): drifts the first time a photo is added. Uncommitted list: fails typecheck on a clean checkout. |
| 2026-12-11 | Replace the old hero entirely, including the strip, DX edge code, controls and phone photo credits. Scope is the hero only (orbit, FILM, description, View Pricing). | Operator, asked directly: "Replace it entirely"; scope: "Hero: orbit, FILM, description, View Pricing". | Keep the black info strip under the orbit (not chosen). |
| 2026-12-11 | Button label is "View Pricing", linking to `#film-services`. | Operator, 2026-12-11: "Switch the button label to View Pricing". | "See Prices", "Film Prices", "Start an Order", "Learn more". |
| 2026-12-11 | The nav uses its existing solid state on /film (`Nav` `solid` prop). | Planner default. The hero is light; the nav's default colourway is white ink over a dark hero. Verified by reading `Nav.tsx` and `NavBar.tsx`. The operator approved the solid white bar in the prototype ("I meant the white background for the nav bar"). | A transparent bar with a fade or inversion: tried in the prototype, rejected by the operator. |
| 2026-12-11 | The solid nav state is present in the prerendered HTML, so the first paint is right. | Operator, shown that the nav would otherwise render white-on-light until hydration: "Fix it in the prerender". Mechanism left to the implementer, within AC-5. | Accept a brief flash until hydration (not chosen). |
| 2026-12-11 | The `<html>` nav attribute comes from an optional `solidNav` flag in `src/routeMeta.ts`, true for every route whose page passes `solid` (`/film`, `/film/<stock>`, `/video/<category>`, 404), returned by `render()` and written by `scripts/build.mjs`; `NavBar` renders its bar attribute from the `solid` prop. Two reviewers found that flagging `/film` alone would leave white ink on a white bar on the other solid pages. | Planner default, from the red-team review. A flag set inside `NavBar` would be global state that leaks between routes; a route-table flag is explicit. The operator chose the outcome ("Fix it in the prerender"). | A module-level flag set by `NavBar`; CSS `:has()` on the bar; accepting the flash. |
| 2026-12-19 | Measure content and use one radius per desktop ring. | Preserve center clearance and match requested circular motion. | Viewport radii distort with aspect ratio. Fixed circles miss font changes. |
| 2026-12-19 | Scale phone sizes from 390 and desktop from the previous layout independently. | Requested proportional phones and 25% larger desktop. | Keeping the earlier cross-breakpoint minimum forces a 364px outer frame onto 1440×900. A phone cap loses proportionality. Check the size step at 701 in preview. |
| 2026-12-11 | Phone wordmark is 24vw ("M"), tablet floors equal the phone sizes at 700px. | Operator, from a size comparison: "Go with M"; "make sure that the tablet breakpoint isn't smaller than the M option. Same with the image". | 20, 28 and 32vw were compared on a device. |
| 2026-12-11 | Add an image-resizing dev dependency and make orbit-sized copies at dev start and build. | Operator, asked about image weight: "Add an image-resizing dev dependency." The package is a planner default: `sharp` (release 0.35.6, `engines` node >=20.9.0, so Node 22 in `.github/workflows/deploy.yml` is covered; the lockfile must carry the Linux binaries, AC-11). | Commit pre-resized files by hand or script (not chosen by the operator); resize in the browser (does not reduce bytes); `vite-imagetools` (would force the photos under `src/`). |
| 2026-12-11 | Copies are named by content hash and written to `public/orbit/`, outside `public/FILM/`. | Planner default. A hash name makes "exists" equal "unchanged", makes pruning trivial and lets the second build pass change nothing. `public/orbit/` rather than a name close to `FILM` avoids confusion on case-insensitive file systems; the dev watcher only watches `public/FILM/`, so output there would loop. | Embed hashes in a manifest or compare modification times (more state, stale-copy risk). |
| 2026-12-11 | A failed resize stops generation with an error at dev-server start and at build; no original is used as a fallback. After the server is up, a later watcher run that fails is logged, keeps the last good output and leaves the server running. | Operator, asked whether to stop or fall back: "Stop with an error." The watcher-after-start behavior is a planner default (a bad photo dropped mid-session should not kill the dev server). | Fall back to the originals (breaks AC-7 silently). |
| 2026-12-11 | Keep the photographer credit data in the code base, moved to `src/film/photoCredits.ts` (exported), and stop displaying it; the orbit list keeps `stock`, `process` and `format` so credits can be looked up later. | Operator, asked about credits: "Keep those in the code base with the images. I want to work on another feature where those may get included." The file location is a planner default. | Put credit handles into the generated list per photo (adds data for gallery photos nobody has credited); keep the credit lines on the page (contradicts "replace it entirely"). |

## Risks

| Risk | Mitigation |
| --- | --- |
| R1: `sharp` is a native-binary dependency. If `package-lock.json` was generated on macOS without the Linux binaries, `npm ci` in the deploy workflow cannot supply them and the build fails. First-time resizing also slows the first dev start. | AC-11 checks the lockfile for `@img/sharp-linux-x64` before merge and relies on the deploy workflow's Node 22 run for the install; hash-named copies make later runs near-instant. `inferred`, not yet run. |
| R2: the phone photo credits stop displaying, including the one for another photographer (`@_haycreates`). The operator accepted this and asked to keep the data. | Requirement 15 and AC-10 keep the data. Whoever builds the credits feature decides where it shows; no credit data exists for gallery photos. |
| R3: phone description size. At 390px wide, FILM at 24vw is about 94px, so the ink-fitted description comes out near 12px. That is small for body copy on a phone. | Operator chose "M" from a device comparison, but did not see the number. Confirm at AC-9; if too small, options are a larger FILM on phones or letting the description exceed the wordmark width on phones only. |
| R4: prerender and hydration. The static HTML cannot know the screen, so frame positions are unknown until mount, and any browser-only call during render would throw and fail every route's build. | Requirement 13 and AC-8 pin the contract; the build is the evidence and runs in CI or by the maintainer. `inferred`, not yet run. |
| R5: the description fit depends on the loaded font. ABC Areal is gitignored, so a machine without it measures the fallback and fits to that. | Re-measure on `document.fonts.ready`; AC-3 is measured with the real font on the maintainer's machine. |
| R6: the larger frames overlap each other on tablets, and orbiting frames can sit against the F or the M. | Accepted in the prototype review; tune ring radii at AC-9 if it reads crowded. |
| R7: Safari. Opening the prototype from disk in Safari showed no images (cause not established). | AC-9 requires a Safari check on the dev server. |
| R8: `DxEdgeCode.tsx`, `dxCode.ts` and its test become unused. | Left in place as out of scope; track as follow-up. |
| R9: the async generator runs inside Vite hooks that CI runs twice per build and the watcher can fire in bursts; an unhandled rejection could end the dev process. | Requirement 5 (serialization, caught rejections, second run a no-op) and AC-11. |
| R10: the nav prerender change touches shared files (`NavBar.tsx`, `routeMeta.ts`, `entry-server.tsx`, `scripts/build.mjs`) that every page uses, and the `solidNav` list mirrors which pages pass `solid` (a new solid page added later could forget the flag and paint half-solid). | Requirement 14 flags all four solid route families so no page is half-solid today; AC-5 checks each; the `routeMeta.ts` comment says to set `solidNav` wherever a page passes `solid`. |
| R11: AC-1 and AC-10 tests are not run by CI (the deploy workflow runs only `npm run build`). | Evidence is the maintainer's local `npm test`; adding a test step to the workflow is a possible follow-up, not part of this change. |

## Session Handoff

See `docs/agents/session-handoff.md` for current session state.
