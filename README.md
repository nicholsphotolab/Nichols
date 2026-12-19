# Nichols Photo Lab — V3 (Vite + React)

## Stack
- Vite + React 19 + React Router + TypeScript
- CSS Modules (per-component) + `src/globals.css` for tokens
- Prerendered as static HTML at build time (`scripts/build.mjs`), so every
  route — including each film stock and video category page — ships as its
  own real `index.html` for SEO, the same as the old Next.js static export

## Run

```bash
npm install
npm run dev
```

Then open http://localhost:3001.

## Deploy (Network Solutions)

`npm run build` produces a static site in `./out` — no Node runtime needed on
the host.

```bash
npm run build      # outputs a static site to ./out
npm run serve      # optional: preview ./out locally at http://localhost:3001
```

Upload the **contents of `out/`** to the host's web root (e.g. via FTP/File Manager).

## Images

- Every `<Image>` (a thin wrapper in `src/components/Image.tsx`, mirroring
  next/image's `fill` behavior) just renders a plain `<img>` — there's no
  optimizer, so source files are served as-is, except the film orbit hero's photos, which the
  build resizes into `public/orbit/` (generated, not committed).
  **Resize/compress other large images before adding them to `public/`** (e.g.
  `sips --resampleHeightWidthMax 1600 -s format jpeg -s formatOptions 70 in.jpg --out out.jpg`).

## Structure

```
src/
  main.tsx               # Client entry — hydrates the prerendered HTML
  entry-server.tsx       # SSR entry used only by scripts/build.mjs to prerender
  App.tsx                # Route table
  RootLayout.tsx         # Wraps every route: OrderProvider, nav brand, footer, cart drawer
  routeMeta.ts           # Per-route <title>/description + the list of routes to prerender
  globals.css            # Tokens (paper-white, darkroom-red, black, b&w grays) + resets
  components/
    Image.tsx, SmartLink.tsx  # next/image and next/link replacements
    layout/              # Site chrome: Nav, MobileMenu, logos, Footer, FontFace, GridOverlay
    page/                # Shared page sections: PageHero, HeroSlides, ProductGrid,
                         #   ProcessSteps, Page.module.css (the <main> wrapper)
    configurator/        # Shared configurator frame, gallery, controls, cross-sell
  order/                 # The cart: OrderProvider, CartDrawer, CartButton, AddedToOrder,
                         #   OrderForm, and the order draft/pricing/summary logic
  lib/                   # Small shared helpers: basePath, media queries, URL state, hooks
  home/                  # Home page
  film/, video/          # Landing page, configurator, data + pricing for each product
  faq/, passport/, quote/
  data/generated/        # gallery + orbit-photo JSON (committed), regenerated from public/FILM/ on every dev/build start
scripts/
  generateStaticData.ts  # the build-time filesystem work behind the film galleries and orbit hero (incl. sharp resizing)
  build.mjs              # client build → SSR build → prerender every route → sitemap.xml/robots.txt
public/
  nichols-logo.svg
```

Each product folder keeps its data (`filmStocksData.ts`, `videoTransferData.ts`)
as the single source for prices, photos and options; the landing-page cards,
the configurator, the cart and the cross-sell strip all read from it.

## Notes
- Nav brand + links use `mix-blend-mode: difference` so they invert against whatever scrolls beneath. The CTA stays solid red.

## TODO

### Home hero "Drop a file to start" (Inflight design E2): check ROES can do it

The design: the home page hero says "Drop your photos. We print them." and has
a drop box (plus a "choose files" link). Once photos are dropped it shows
"N photos ready" and a **Pick sizes →** button that carries on into the order.
Before building it, confirm our ROES ordering system
(`roesweb.com`, config `NicholsRW`) can support it.

What it needs:

1. **Hand-off into ROES.** Photos dropped or chosen on our home page have to
   arrive in a ROES order already loaded, so **Pick sizes →** opens ROES with
   them in it. That needs one of: a ROES API or upload endpoint, a link that
   can carry image URLs into a new order, or a ROES upload step we can embed
   on our page.
2. **Somewhere to put the files.** The site is static, with no server. If ROES
   can't take the files straight from the browser, they need temporary
   storage (ROES's server or our own) and links passed on to ROES.
3. **File rules.** Which types ROES accepts (JPG, TIFF, PNG?), how large, and
   how many per order, so the drop box can say so and refuse the rest.
4. **Phones.** There's no drag and drop on a phone, so "choose files" has to
   do the same job.
5. **Privacy.** Customers' photos would pass through our page before ROES; we
   need to say where they go.

Questions for ROES:

- Is there an API or a URL that starts an order with photos already in it?
- Can its upload step be embedded on another site?
- Does ROES Web already have drag and drop of its own?

Fallback if none of these work: keep the look, but the drop box and "choose
files" just open ROES's own upload step in a new tab, with no photos carried
over.
