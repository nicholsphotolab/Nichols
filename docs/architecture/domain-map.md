# Domain Map

Owner: Engineering
Status: active
Last verified: 2026-12-04

| Domain | Owns | Depends on |
| --- | --- | --- |
| `src/film`, `src/video` | Product data, pricing, pages | components, order, lib |
| `src/order` | Cart, draft, order sheet | film and video pricing, lib |
| `src/home`, `src/faq`, `src/passport`, `src/quote` | Pages | components, lib |
| `src/components` | Chrome and shared sections | lib |
| `src/lib` | Helpers and hooks | React |
| `scripts` | Static data and prerender | `src/entry-server.tsx`, film data |

## Safe for concurrent work

Individual page folders.

## Single-lane

`src/globals.css`, `src/App.tsx`, `src/routeMeta.ts`, `src/order/`, `scripts/`.
