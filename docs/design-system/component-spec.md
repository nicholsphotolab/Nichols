# Component Spec Sheet

Owner: Engineering
Status: draft
Last verified: 2026-12-11

Pixel-level inventory of the components and controls used on the site, extracted from the CSS modules in `src/` and the tokens in `src/globals.css`. Written as a Figma build sheet: every value is what ships today, not what it should be. Narrative rules live in `design-language.md`; this file is the measurements.

How to read it:

- **Desktop** is the default; **≤700px** is the phone layout. Other breakpoints are 900px (nav and configurator collapse) and 1024px (page padding). Every value is px unless noted.
- **Height** is computed from font-size × line-height + padding + borders. Where line-height is `normal` (marked ≈) the real height depends on the font's metrics: check it against the Figma text style.
- Every `text-transform: uppercase` control also has `letter-spacing: 0.02em` unless stated.
- Source file is in the last column or heading. Not yet covered: see **Not yet inventoried** at the end.

## 1. Foundations

### Colour

| Token | Hex | Use |
| --- | --- | --- |
| `--paper-white` | #f9f8f4 | Page ground, text on dark/red |
| `--black` | #010101 | Text, rules, selected fills |
| `--darkroom-red` | #ff0100 | The one accent: primary buttons, hover, checked states, focus ring |
| `--darkroom-red-light` | #fc7d7a | Hover preview of a red selection (50/50 red and paper-white) |
| `--bw-200` | #d6d3cc | Dividers, image placeholders, unchecked boxes |
| `--bw-400` | #a09991 | Secondary text, disabled, placeholders |
| `--bw-600` | #666666 | Body copy, captions, idle outlines |

Overlays: scrim `rgba(1,1,1,0.55)` (cart drawer, order form), `rgba(1,1,1,0.5)` (modal). Added-to-order band: `bw-200` 25% over `paper-white`.

### Typeface

ABC Areal Variable (`--font-sans`), system fallback. Body weight 400, display weight 700. Numbers use lining + tabular figures everywhere (prices and counts align in columns). The font is licensed and is not in the repository.

### Spacing and layout

| Item | Value |
| --- | --- |
| Grid | 12 columns, 24px gutter |
| Page padding (`--page-pad`) | 60px; 16px at ≤700px |
| Nav clearance (`--nav-clearance`) | 80.5px (nav bar is 60px) |
| Page vertical gap | 48px (1024px: 40px; 700px: 32px) |
| Page bottom padding | 40px (roomy 80px; 1024px: 80px; 700px: 60px) |
| Default image ratio | 15.1929 / 20.3075 (portrait, about 3:4); wide is the inverse |
| Hero title size | 200/1440 of viewport width, 58px on phones |

### Motion

| Token | Curve | Use |
| --- | --- | --- |
| `--ease-out` | cubic-bezier(0.23, 1, 0.32, 1) | UI transitions, 160 to 420ms |
| `--ease-soft` | cubic-bezier(0.4, 0, 0.2, 1) | Accordions, panels, 300 to 350ms |
| `--ease-carousel` | cubic-bezier(0.65, 0, 0.35, 1) | Slide tracks, 480ms |

Press feedback: `transform: scale(0.97)` at 120ms on buttons (`0.99` on the checkout button, `0.92` on cart steppers). Every transition has a `prefers-reduced-motion` off-switch. Hover styles apply only under `(hover: hover) and (pointer: fine)`.

### Focus

Global: `2px solid --darkroom-red`, offset 3px, on `:focus-visible`. Containers focused for screen readers (`tabindex=-1`) show no ring. Cart drawer controls use offset 2px; the cart button uses offset 4px; the check box draws a 2px paper-white plus 2px black double ring; text inputs switch the bottom border to red instead.

## 2. Type styles

Sizes at desktop → phone. Weight 700 = bold, 400 = regular.

| Style | Size | Weight | Line height | Tracking | Case | Where |
| --- | --- | --- | --- | --- | --- | --- |
| Hero title | 200/1440 vw → 58 | 700 | 0.85 → 1 | 0.02em → 0 | UPPER | `PageHero` |
| Quote title | `--hero-type-size` (40 to 640) | 700 | 0.78 | -0.02em | UPPER | `QuotePage` |
| Hero description | 24/1440 vw → 20 | 400 | 1.3 → 1.2 | -0.01em → 0 | sentence | `PageHero` |
| Hero meta | 14/1440 vw → 12 | 400 | 1.3 | 0.02em | UPPER | `PageHero` |
| Product title | clamp(40, 5vw, 64) → clamp(32, 9vw, 44) | 700 | normal | 0.02em | UPPER | Configurator |
| Product blurb | 20 → 15 | 400 | normal → 1.45 | 0.01em | sentence | Configurator |
| Section heading | 24 | 700 | normal | 0.02em | UPPER | Product grid, more products, packages, cart drawer |
| Total label | 24 → 16 | 700 | normal | 0.08em | UPPER | Configurator |
| Card name (large) | 24 → 20 | 700 | normal or 1 | 0.02em | UPPER | More products, passport |
| Card format | 18 → 16 | 400 | normal | 0.02em | UPPER | Product grid |
| Card tag | 14 → 12 | 700 | normal | 0.02em | UPPER | Product grid |
| Card price | 16 / 14 → 13 or 14 | 400 | normal or 1 | 0.02em | as written | Cards |
| Nav menu link | clamp(28, 6vw, 64) | 400 (active 700) | 0.95 | -0.01em | UPPER | Mobile menu |
| Process step / item name | 24 → 13 / 16 | 400 or 700 | normal | 0.02em | UPPER | `ProcessSteps` |
| Process intro | clamp(18, 1.8vw, 24) | 400 | 1.4 | -0.01em | sentence | `ProcessSteps` |
| FAQ question | 24 | 400 (open 700) | normal | 0.02em | UPPER | `FaqAccordion` |
| FAQ answer | 16 | 400 | 1.6 | none | sentence | `FaqAccordion` |
| Body, row label | 16 → 13 | 400 | normal | 0.02em | UPPER (labels) | Configurator rows |
| Line item name / amount | 16 → 14 | 400 | normal | 0.01em | sentence | Configurator total |
| Line item sub | 12 → 11 | 400 | normal | 0.02em | sentence | Configurator total |
| Caption | 13 → 12 | 400 | 1.25 | none | sentence | Caption pills |
| Cart item title | 18 | 700 | normal | 0.02em | UPPER | Cart drawer |
| Cart summary, field label | 12 | 400 | 1.3 / normal | 0.02em | UPPER (labels) | Cart drawer |
| Form input | 24 → 20 (quote), 18 (order form) | 400 | 1.2 / 1.3 | 0.02em / 0.01em | sentence | Quote, order form |
| Footer text | 16 | 400 | 1.25 | 0.02em | UPPER | Footer |

## 3. Buttons

Grouped by role. Heights are computed; fixed sizes are marked.

### 3.1 Primary (red fill)

All are `--darkroom-red` fill with `--paper-white` text, uppercase, square corners. They are not one component today: seven different sizes.

| Name | Size / type | Padding | Border | Height | Width | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Nav CTA "Order prints" | 14 / 400 | 9px 0 | none | 35 (fixed) | 143 (fixed) | `Nav` `.cta` |
| Add to order | 24 / lh 1 | 14 24 | 2px red | 56 | 3 of 6 sub-columns; full width ≤700 (16px type, 14 18 padding, sticky 16px from bottom) | `Configurator` `.addBtn` |
| Checkout | 20 / lh normal | 16 24 | none | ≈56 | 100% of drawer | `CartDrawer` `.checkout` |
| Order form primary | 18 / lh 1 | 14 20 | 2px red | 50 | content | `OrderForm` `.primary` |
| Quote submit | 20 | 10 16 | none | ≈44 | content | `QuotePage` `.submit` |
| Cart resume "Continue" | 12 / lh 1 | 9 14 | 2px red | 34 | content | `CartDrawer` `.resumeBtn` |
| Mobile menu order link | clamp(16, 2.5vw, 20) | 12 18 | none | ≈43 | content | `MobileMenu` `.orderLink` |

States: pressed `scale(0.97)` (checkout `0.99`); hover varies (checkout and drawer controls `opacity 0.75`, quote submit `brightness(1.08)`, nav CTA reveals a `→`). Nav CTA hides at ≤900px.

### 3.2 Secondary (outline)

| Name | Size / type | Padding | Border | Height | Source |
| --- | --- | --- | --- | --- | --- |
| Option pill | 20 / lh 1 → 16 at ≤700 | 10 20 → 8 16 (900) → 6 12 (700) | 2px `bw-600` | 44 → 36 → 28 | `ConfiguratorControls` `.pill` |
| Caption pill | 20 / lh 1, glyph 20×24 | 10 20 | 2px `bw-600` | 44 | `.captionPill` |
| Order form ghost | 18 / lh 1 → 16 | 14 20 → 12 16 | 2px black | 50 | `OrderForm` `.ghost` |
| Cart resume ghost | 12 / lh 1 | 9 14 | 2px black | 34 | `CartDrawer` `.resumeBtnGhost` |
| Hero mobile CTA | 16 / lh 1.2, paper-white fill, black text | 10 20 | none | ≈39 | `PageHero` `.cta` (≤700 only) |

Pill states: idle `bw-600` border and text on transparent; hover border and text go black; selected black fill, black border, paper-white text; pressed `scale(0.97)`. Gap between pills 16 (12 at ≤700).

### 3.3 Chip (cart button in the nav)

`CartButton` `.chip`: 2px paper-white border, 14px uppercase, padding 6 10. Width 86 (one digit), 93 (two), 103 (three); height 35. Over a scrolled or solid bar it flips to a black border and text. Hover inverts (fill and text swap). Hit area on phones grows to 44px tall using negative margins, so the layout stays 35. Hidden at ≤700 when the cart is empty.

### 3.4 Text and icon buttons

| Name | Type | Hit area | Source |
| --- | --- | --- | --- |
| Mobile menu toggle | 16 → 20 at ≤700, lh 24, UPPER | padding 10 at ≤700 | `MobileMenu` `.toggle` |
| Cart drawer close | 16 UPPER | padding 10 0 10 16 | `CartDrawer` `.close` |
| Field / details toggle, remove | 12 UPPER | padding 10 0 10 16 | `CartDrawer` |
| Quantity stepper (configurator) | 24, button width 24; 28 / 32 at ≤700; gap 20 | 24 wide | `ConfiguratorControls` `.stepperBtn` |
| Quantity stepper (cart drawer) | 24 bold, gap 40; row stepper 16 with 14px value | padding 10, margin -10 | `CartDrawer` |
| Product grid arrows | 24 bold, gap 15, disabled `bw-400` | | `ProductGrid` `.arrow` |
| FAQ trigger | full row, 24 UPPER, padding 20 0 | row | `FaqAccordion` |
| Process step button | 24 UPPER, `bw-400` idle, black bold active | | `ProcessSteps` `.stepBtn` |
| Hero slide pause | 12, tracking 0.08em, opacity 0.75 | padding 4 0 | `HeroSlides` `.pause` |
| Added-to-order link | 14 red, hover opacity 0.7 | | `AddedToOrder` `.link` |
| Modal close | 24, padding 4, top/right 12 | | `.modalClose` |

## 4. Form controls

| Control | Spec | Source |
| --- | --- | --- |
| Text input (quote) | transparent, 1px black bottom rule only, padding 4 0 10, 24px (20 at ≤700), placeholder `bw-400`; focus: rule turns red | `QuotePage` `.input` |
| Text input (order form) | same pattern, padding 2 0 8, 18px | `OrderForm` `.input` |
| Textarea | quote: min-height 96, bottom rule; order form: min-height 72, 1px black box, padding 8 10 | |
| Field label | quote 16 UPPER black; order form 13 UPPER 0.08em `bw-600`; cart 12 UPPER `bw-600` | |
| Check box | 14×14, `bw-200`; checked red; hover `bw-400`; focus double ring | `.checkBox` |
| Choice swatch (cart) | 12×12, `bw-200`; selected red; hover `darkroom-red-light` | `.swatch` |
| Format thumbnail | 80×80 `bw-200` square, 2px inside border on hover (`bw-600`) and selected (black), label 11 UPPER, max-width 84, gap 20 | `.thumbFrame` |
| Summary block (quote) | 1px black border, padding 16 20, label 16 `bw-400`, text 20 | `.summaryBlock` |

## 5. Navigation

| Part | Spec |
| --- | --- |
| Bar | fixed, 60px tall (13.5px top/bottom padding, `--page-pad` sides). Gradient scrim 120px tall, black 50% to 0. After scrolling: solid paper-white, scrim off |
| Brand logo | 145.41×33 centred (≥901px); 171.9 wide, left, at ≤700 (width `min(171.9, 100vw − 212)`, ratio 171.9:39) |
| Menu toggle | left at ≥901px; right at ≤900px |
| CTA and cart | right-aligned; below 900px CTA hides and cart sits left of the toggle (margin-right 76; 82 at ≤700) |
| Menu panel | full-screen, slides down 600ms `--ease-out`, paper-white, top padding 80.5, body padding 20 / `--page-pad` / 60, link gap `clamp(20, 4vw, 58)` |
| Menu links | `clamp(28, 6vw, 64)` UPPER, idle opacity 0.5, active 700 at full opacity |
| Footer | paper-white, padding 40 / `--page-pad` (32 at ≤900), 4 columns of 3-of-12, 16 UPPER text, link gap 20, hover red. Nav column hidden at ≤700. Logo wipe 1.7s. Divider 1px black |

## 6. Cards

| Card | Image | Text | Source |
| --- | --- | --- | --- |
| Product grid card | square (1:1), gap 12 (8 at ≤700) to text | tag 14 bold, format 18, price 14 `bw-600`, text gap 4. Phone: 2-col grid, gap 32 16 | `ProductGrid` |
| More-products card | `--image-ratio`, 1px black outline placeholder with 45° hatch (10px stripe, black 6%) | name 24 bold UPPER, price 16; 4 columns, gap 24 (32 16 at ≤700); hover shows a 42px arrow and 2px black rule | `MoreProducts` |
| Passport package | `--image-ratio-wide`, columns 1–5 and 8–12 | name 24 bold (20 at ≤700), price 16; toggle arrow 42 bold, rotates 180; expanding panel 350ms; 1px black divider | `PassportPackages` |
| Cart drawer item | 80 wide, 3:4, `bw-200`; 24 gap to text; list gap 30 | title 18 bold, price 16, summary 12 `bw-600` | `CartDrawer` |
| Added-to-order band | 32×32 thumbnail | padding 24, gap 24, min width 333, 24 from bottom, centred, fade 260ms; label 14 bold | `AddedToOrder` |

## 7. Overlays

| Overlay | Spec |
| --- | --- |
| Cart drawer | right-anchored; width `min(max(4 columns + page pad, 400), 100vw)`; slides in 420ms; head padding 30 `--page-pad` 0; foot padding 30 `--page-pad`; scrim 320ms. Rules 2px black. "Resume" box 2px black border, padding 16 |
| Order form sheet | max-width 760, padding 40, 2px black border, gap 24; field grid 3 columns gap 24; table 15px with 1px rules; overlay padding 40 `--page-pad`; prints on paper (no overlay, 11pt table) |
| Info modal | width `min(480, 100%)`, padding 32, paper-white; title 24 UPPER (18 at ≤700), body 16 / 1.5 (15 at ≤700) |

## 8. Heroes and dividers

| Item | Spec |
| --- | --- |
| Page hero | full-bleed, min-height 100svh; padding 80.5 / `--page-pad` / 13svh. Title columns 1–6; description 7 columns; meta columns 11–12. Scrim default gradient black 50% (strong 70%, flat 20%). Footer strip 48.5 (44 on phones) |
| Slide indicator | 2px rail, one segment per slide; hit area 24px reaching 22px up; rail paper-white 35% |
| Divider (section) | 2px black (configurator, cart, order form) |
| Divider (list) | 1px black (FAQ, process steps, footer, passport) |
| Progress track (phone gallery) | 2px, `bw-200` rule with a black mark one slide wide, 480ms |

## 9. Inconsistencies to resolve while designing

- **Primary button:** seven sizes (see 3.1): type 12 to 24, padding from `9 14` to `16 24`, with or without a 2px red border. Pick one or two sizes.
- **Pill vs ghost:** the ghost button (black border) and the option pill (`bw-600` border) are the same shape at different greys.
- **Borders:** 1px, 2px, and "none" used for equivalent roles (dividers, outlines, inputs).
- **Input underline:** 24px type in the quote form, 18px in the order form.
- **Line heights:** many controls use `lh 1`, others `normal`; the pixel heights above for `normal` are estimates.
- **Hover:** four different primary hover behaviours (arrow reveal, `opacity 0.75`, `brightness`, none).
- **Touch targets:** the project rule is 44px minimum. Pills at ≤700 (28px), resume buttons (34px) and 12px text toggles (padded to 10) fall under it unless the hit area is extended.

## 10. Not yet inventoried

Home hero and intro (`home/`), film orbit and film hero (`film/`), menu photo stack, DX edge code, hero logo, grid overlay, `NotFoundPage`, and the ROES evaluation page (`src/roes/`, not production). Say which to add next.
