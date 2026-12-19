# Design Language

Owner: Engineering
Status: active
Last verified: 2026-12-19

## Overview

Established, analog-craft and editorial. Source: `.impeccable.md`. Where this document is silent, WCAG 2.1 AA applies.

## Color Palette

Tokens in `src/globals.css`: `--paper-white` #f9f8f4 (background), `--black` #010101 (text), `--darkroom-red` #ff0100 (single accent), `--darkroom-red-light` #fc7d7a (hover preview), `--bw-200` #d6d3cc (borders), `--bw-400` #a09991 (secondary), `--bw-600` #666666 (captions). Light mode only.

## Typography Scale

ABC Areal Variable through `--font-sans`. Large uppercase display type; `--hero-type-size` sizes the quote page's title and design library examples; page heroes use the 200/1440 title in `PageHero.module.css`, and the film orbit hero's FILM is 24vw on phones. A full type ramp is TBD; see the component CSS Modules. Note: `.impeccable.md` still names Inter Variable, which the code no longer uses.

## Spacing and Layout

12-column grid with 24px gap; `--page-pad` 60px, 16px at 700px and below; `--nav-clearance` 80.5px. Images use `--image-ratio` or `--image-ratio-wide`.

## Component Patterns

Paired `.tsx` and `.module.css`. Shared hero, product grid, process steps and configurator frame in `src/components/`.

## Motion and Animation

`--ease-out`, `--ease-soft`, `--ease-carousel`. Purposeful motion only, with reduced-motion handling.

## Platform/Framework Conventions

Web: WCAG 2.1 AA. No component library. The film hero follows the browser’s reduced-motion preference and has no on-page pause control. This leaves a potential gap against WCAG 2.2.2 for continuous motion.

## Accessibility

Keyboard operable, visible focus, meaningful accessible names, skip link to `#main`. `--darkroom-red` and `--bw-400` need contrast care for small text. Touch targets at least 44px.

## Document Maintenance

Update when tokens or shared patterns change.
