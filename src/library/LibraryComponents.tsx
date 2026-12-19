// LibraryComponents.tsx
// The Components half of /library: the site's real components, rendered live
// with sample data from the same content files the pages use. Each specimen
// names its source file and the tokens it leans on, and shows its states side
// by side where a state can be set from props (selected, on/off, disabled).
// Hover is left live — move the pointer over a specimen to see it.

import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  CaptionPills,
  CheckRow,
  FormatThumbs,
  InfoModal,
  Pills,
  RowLabel,
  Stepper,
} from "@/components/configurator/ConfiguratorControls";
import DxEdgeCode from "@/components/DxEdgeCode";
import MoreProducts from "@/components/configurator/MoreProducts";
import PageHero from "@/components/page/PageHero";
import ProcessSteps from "@/components/page/ProcessSteps";
import ProductGrid from "@/components/page/ProductGrid";
import FaqAccordion from "@/faq/FaqAccordion";
import { FAQ_SECTIONS } from "@/faq/faqData";
import { FILM_CARDS, FILM_STEPS } from "@/film/filmPageContent";
import {
  HALF_FRAME_CAPTIONS,
  HALF_FRAME_LABELS,
  HALF_FRAME_ORDER,
  PUSH_PULL_MAX,
  PUSH_PULL_MIN,
  clampPushPull,
  pushPullShort,
} from "@/film/filmPricing";
import { STOCKS } from "@/film/filmStocksData";
import { DEFAULT_CREDIT, creditFor } from "@/film/photoCredits";
import AddedToOrder from "@/order/AddedToOrder";
import CartButton from "@/order/CartButton";
import CartDrawer from "@/order/CartDrawer";
import OrderProvider, { useOrder } from "@/order/OrderProvider";
import styles from "./LibraryPage.module.css";

const C41 = STOCKS["c-41"];

/** One component on the page: a stage (or several state stages) plus notes. */
function Specimen({
  name,
  source,
  tokens,
  notes,
  wide,
  children,
}: {
  name: string;
  source: string;
  tokens?: string[];
  notes: string;
  /** Full content width rather than half. */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <article className={`${styles.specimen} ${wide ? styles.specimenWide : ""}`}>
      <div className={styles.specimenStages}>{children}</div>
      <div className={styles.meta}>
        <span className={styles.metaName}>{name}</span>
        <code className={styles.source}>{source}</code>
        <span className={styles.metaUse}>{notes}</span>
        {tokens && tokens.length > 0 && (
          <span className={styles.tokenList}>
            {tokens.map((t) => (
              <code key={t} className={styles.token}>{t}</code>
            ))}
          </span>
        )}
      </div>
    </article>
  );
}

/** A labelled stage for one state of a component. */
function Stage({ state, children, dark, bleed }: { state: string; children: ReactNode; dark?: boolean; bleed?: boolean }) {
  return (
    <div className={styles.stageWrap}>
      <span className={styles.stateLabel}>{state}</span>
      <div className={`${styles.stage} ${dark ? styles.stageDark : ""} ${bleed ? styles.stageBleed : ""}`}>{children}</div>
    </div>
  );
}

const noop = () => {};

function PillsSpecimen() {
  const [sel, setSel] = useState<string | null>("SCANS ONLY");
  const outputs = ["SCANS ONLY", "PRINTS + SCANS", "DEVELOP ONLY"];
  return (
    <Specimen
      name="Pills"
      source="components/configurator/ConfiguratorControls.tsx · Pills"
      tokens={["--black", "--bw-600", "--bw-200", "--ease-out"]}
      notes="A one-of-many choice. The chosen pill fills black; the rest sit in grey and darken on hover."
    >
      <Stage state="Nothing chosen">
        <Pills values={outputs} selected={null} onSelect={noop} />
      </Stage>
      <Stage state="Selected (try it)">
        <Pills values={outputs} selected={sel} onSelect={setSel} />
      </Stage>
    </Specimen>
  );
}

function FormatSpecimen() {
  const [sel, setSel] = useState<string>("35MM");
  return (
    <Specimen
      name="Format thumbnails"
      source="ConfiguratorControls.tsx · FormatThumbs"
      tokens={["--black", "--bw-200", "--image-ratio"]}
      notes="80px product shots with a caption. The chosen one is ringed in black; a format with no photo yet shows a grey block."
    >
      <Stage state="Live">
        <FormatThumbs
          values={C41.sizes}
          selected={sel}
          onSelect={setSel}
          image={(v) => C41.sizeImages?.[v]}
          label={(v) => v}
        />
      </Stage>
    </Specimen>
  );
}

function CheckSpecimen() {
  const [on, setOn] = useState(true);
  const [half, setHalf] = useState<string>("INDIVIDUAL");
  const [stops, setStops] = useState(1);
  return (
    <Specimen
      name="Check row, caption pills, stepper"
      source="ConfiguratorControls.tsx · CheckRow, CaptionPills, Stepper"
      tokens={["--darkroom-red", "--black", "--bw-600"]}
      notes="A checkbox that switches a block of options on. Inside: pills with a frame glyph and caption, or a −/+ stepper that disables at its limits."
      wide
    >
      <Stage state="Off">
        <CheckRow label="Half Frame Camera" checked={false} onChange={noop} />
      </Stage>
      <Stage state="On, with caption pills">
        <CheckRow label="Half Frame Camera" checked onChange={noop}>
          <CaptionPills
            values={HALF_FRAME_ORDER}
            selected={half}
            onSelect={setHalf}
            label={(v) => HALF_FRAME_LABELS[v] ?? v}
            caption={(v) => HALF_FRAME_CAPTIONS[v]?.(72) ?? ""}
            glyphCount={(v) => (v === "PAIRED" ? 2 : 1)}
          />
        </CheckRow>
      </Stage>
      <Stage state="Stepper at its limit (− disabled)">
        <CheckRow label="Pull / Push" checked onChange={noop}>
          <Stepper value={PUSH_PULL_MIN} min={PUSH_PULL_MIN} max={PUSH_PULL_MAX} onStep={noop} label="Stops (at limit)" format={pushPullShort} />
        </CheckRow>
      </Stage>
      <Stage state="Live">
        <CheckRow label="Pull / Push" checked={on} onChange={setOn}>
          <Stepper
            value={stops}
            min={PUSH_PULL_MIN}
            max={PUSH_PULL_MAX}
            onStep={(d) => setStops((v) => clampPushPull(v + d))}
            label="Stops of push or pull"
            format={pushPullShort}
          />
        </CheckRow>
      </Stage>
    </Specimen>
  );
}

function RowLabelSpecimen() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Specimen
      name="Row label and explainer"
      source="ConfiguratorControls.tsx · RowLabel, InfoModal"
      tokens={["--bw-600", "--black", "--paper-white"]}
      notes="A row heading. With an explainer it gets a ↗ that opens a modal (works the same on touch); without one it's plain text."
    >
      <Stage state="Plain">
        <RowLabel label="Exposures" />
      </Stage>
      <Stage state="With explainer (click it)">
        <RowLabel label="Output" onExplain={setOpen} />
      </Stage>
      {open && (
        <InfoModal
          label={open}
          onClose={() => setOpen(null)}
          copy={{ Output: "Scans only, prints and scans, or develop only. This is sample copy in the library; each page passes its own." }}
        />
      )}
    </Specimen>
  );
}

function CartSpecimen() {
  return (
    <Specimen
      name="Cart button"
      source="order/CartButton.tsx"
      tokens={["--black", "--paper-white"]}
      notes="The nav's cart chip, shown here in its solid-bar colourway. Over a photo hero it is paper white until the bar turns solid. On phones and tablets it is plain CART (n) text with no box, matching MENU."
    >
      <Stage state="Solid bar (live count)">
        <CartButton solid />
      </Stage>
    </Specimen>
  );
}

function AccordionSpecimen() {
  return (
    <Specimen
      name="Accordion"
      source="faq/FaqAccordion.tsx"
      tokens={["--black", "--bw-200", "--bw-600", "--ease-out"]}
      notes="Question rows that open one answer at a time. Real FAQ content."
      wide
    >
      <Stage state="Live">
        <div className={styles.fill}>
          <FaqAccordion items={FAQ_SECTIONS[0].items.slice(0, 3)} />
        </div>
      </Stage>
    </Specimen>
  );
}

function OrderSpecimens() {
  const { openCart } = useOrder();
  const [note, setNote] = useState<string | null>(null);
  const [n, setN] = useState(0);
  return (
    <>
      <Specimen
        name="Added to order"
        source="order/AddedToOrder.tsx"
        tokens={["--black", "--paper-white", "--ease-out"]}
        notes="The confirmation band that slides up after Add to order, with a link to the cart. It nudges again on a repeat add and hides itself after a pause."
      >
        <Stage state="Trigger it">
          <button
            type="button"
            className={styles.demoButton}
            onClick={() => {
              setN((v) => v + 1);
              setNote(`Added Kodak Portra 400, 35MM to your order (${n + 1})`);
            }}
          >
            Show the toast
          </button>
        </Stage>
        <AddedToOrder note={note} image="/C-41_35mm.webp" onViewCart={openCart} />
      </Specimen>
      <Specimen
        name="Cart drawer"
        source="order/CartDrawer.tsx"
        tokens={["--paper-white", "--black", "--darkroom-red-light", "--ease-out"]}
        notes="The slide-out order panel. It's mounted once for the whole site, so this opens the real one with whatever is in your order."
      >
        <Stage state="Open it">
          <button type="button" className={styles.demoButton} onClick={openCart}>
            Open the cart
          </button>
        </Stage>
      </Specimen>
    </>
  );
}

export function ComponentsTab() {
  return (
    <>
      <div className={styles.specimens}>
        <PillsSpecimen />
        <FormatSpecimen />
        <CheckSpecimen />
        <RowLabelSpecimen />
      </div>
      <div className={styles.sectionSpecimens}>
      <Specimen
        name="Nav and footer"
        source="components/layout/Nav.tsx, NavBar.tsx, MobileMenu.tsx, Footer.tsx"
        tokens={["--nav-clearance", "--page-pad", "--darkroom-red"]}
        notes="Both are live on this page: the nav bar at the top (MENU opens the full-screen menu on phones) and the footer at the bottom, whose logo reveals as you scroll to it."
        wide
      >
        <Stage state="Jump to them">
          <div className={styles.jumpRow}>
            <a href="#main" className={`${styles.demoLink} reveal-on-hover`}>
              Top of page<span className="reveal-arrow" aria-hidden="true">↑</span>
            </a>
            <a href="#library-end" className={`${styles.demoLink} reveal-on-hover`}>
              Footer<span className="reveal-arrow" aria-hidden="true">↓</span>
            </a>
          </div>
        </Stage>
      </Specimen>

      <Specimen
        name="Page hero"
        source="components/page/PageHero.tsx"
        tokens={["--hero-type-size", "--nav-clearance", "--page-pad", "--grid-gap"]}
        notes="Every inner page opens with this: a full-bleed photo, the label, the giant wordmark and a short description. Shown with the FAQ page's settings."
        wide
      >
        <Stage state="FAQ" bleed>
          <div className={styles.heroStage}>
            <PageHero
              label="FAQ"
              title="FAQ"
              titleBearing={0.078}
              image="/FAQ-Hero.jpg"
              description="Answers to the questions we hear most, from film processing and prints to passport photos and visiting the shop."
            />
          </div>
        </Stage>
      </Specimen>

      <Specimen
        name="Product grid"
        source="components/page/ProductGrid.tsx"
        tokens={["--image-ratio", "--grid-gap", "--ease-carousel"]}
        notes="A swipeable row of product cards with arrow buttons that disable at each end. Shown with the film page's cards."
        wide
      >
        <Stage state="Film cards" bleed>
          <ProductGrid heading="Film" label="Film products" itemsLabel="film stocks" cards={FILM_CARDS} />
        </Stage>
      </Specimen>

      <Specimen
        name="Process steps"
        source="components/page/ProcessSteps.tsx"
        tokens={["--grid-cols", "--grid-gap", "--bw-200"]}
        notes="Numbered columns explaining how a service works, each item optionally linking on. Shown with the film page's steps."
        wide
      >
        <Stage state="Film steps" bleed>
          <ProcessSteps steps={FILM_STEPS} />
        </Stage>
      </Specimen>

      <Specimen
        name="More at the lab"
        source="components/configurator/MoreProducts.tsx"
        tokens={["--image-ratio", "--grid-gap"]}
        notes="The cross-sell row at the foot of every configurator, leaving out the product being viewed."
        wide
      >
        <Stage state="From C-41" bleed>
          <MoreProducts family="c-41" />
        </Stage>
      </Specimen>

      </div>
      <span id="library-end" />
    </>
  );
}

export function OrderTab() {
  return (
    <OrderProvider>
      <div className={styles.specimens}>
        <CartSpecimen />
        <OrderSpecimens />
      </div>
      <CartDrawer />
    </OrderProvider>
  );
}

export function FaqTab() {
  return (
    <div className={styles.specimens}>
      <AccordionSpecimen />
    </div>
  );
}

export function FilmTab() {
  return (
    <div className={styles.sectionSpecimens}>
      <Specimen
        name="Configurator"
        source="components/configurator/ConfiguratorLayout.tsx, film/FilmStockConfigurator.tsx"
        tokens={["--grid-cols", "--image-ratio"]}
        notes="The full product page: gallery on one side, option rows built from the small pieces above, and a running price with Add to order. It writes choices into the page address, so it's linked here rather than copied."
        wide
      >
        <Stage state="See it live">
          <div className={styles.jumpRow}>
            {(["c-41", "bw", "e-6"] as const).map((s) => (
              <Link key={s} to={`/film/${s}`} className={`${styles.demoLink} reveal-on-hover`}>
                {STOCKS[s].name}<span className="reveal-arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </Stage>
      </Specimen>
    </div>
  );
}

export function VideoTab() {
  return (
    <div className={styles.sectionSpecimens}>
      <Specimen
        name="Video transfer"
        source="video/VideoPage.tsx"
        tokens={["--grid-cols", "--image-ratio"]}
        notes="The video transfer page: VHS, reels and the other tape and disc formats, each with its own configurator. Linked here rather than copied, like the film configurator."
        wide
      >
        <Stage state="See it live">
          <div className={styles.jumpRow}>
            <Link to="/video" className={`${styles.demoLink} reveal-on-hover`}>
              All video transfer<span className="reveal-arrow" aria-hidden="true">↗</span>
            </Link>
            <Link to="/video/tapes-discs" className={`${styles.demoLink} reveal-on-hover`}>
              Tapes &amp; discs<span className="reveal-arrow" aria-hidden="true">↗</span>
            </Link>
            <Link to="/video/reels" className={`${styles.demoLink} reveal-on-hover`}>
              Film reels<span className="reveal-arrow" aria-hidden="true">↗</span>
            </Link>
          </div>
        </Stage>
      </Specimen>
    </div>
  );
}

/** Components deleted from the code, and the commit that still has each one. */
const REMOVED: { name: string; file: string; commit: string; was: string }[] = [
  {
    name: "Film hero (photo strip)",
    file: "src/film/FilmHero.tsx",
    commit: "4ae66a6",
    was: "The film page's slideshow hero: FILM over the photo, with a black strip naming the stock, process and format, its DX edge code, pause and arrows. Replaced by the orbit hero.",
  },
  {
    name: "Orbit hero Pause/Play",
    file: "src/film/FilmOrbitHero.tsx",
    commit: "937d208",
    was: "A Pause/Play button in the corner of the film orbit hero. The hero is still in use; only the button was taken out.",
  },
  {
    name: "Menu photo stack",
    file: "src/components/layout/MenuPhotoStack.tsx",
    commit: "26bb3b6",
    was: "In the full-screen menu, the hovered link's page hero shown as a stacked photo beside the links.",
  },
  {
    name: "Services index",
    file: "src/home/ServicesIndex.tsx",
    commit: "cad6c95",
    was: "The home page's four service cards: a label over an image, the others desaturating on hover, Video's card playing a silent clip.",
  },
];

/** Components kept for later: still in the code but on no page, then ones only git has. */
export function UnusedTab() {
  const credits = [
    { state: "Default, desktop photos", ...creditFor("Portra 400", DEFAULT_CREDIT.desktop) },
    { state: "Default, phone photos", ...creditFor("Portra 400", DEFAULT_CREDIT.mobile) },
    { state: "Stock with its own photographer", ...creditFor("Ilford HP5 Plus 400", DEFAULT_CREDIT.desktop) },
  ];
  return (
    <>
      <div className={styles.specimens}>
        <Specimen
          name="DX edge code"
          source="components/DxEdgeCode.tsx, lib/dxCode.ts"
          tokens={["--paper-white"]}
          notes="The barcode printed along a film strip's edge, drawn from the stock name and frame number. Last used on the film hero's photo strip. Its encoding is a behavior contract: docs/architecture/contracts/dx-edge-code.md."
        >
          <Stage state="Portra 400, frames 12 and 13" dark>
            <div className={styles.dxRow}>
              <DxEdgeCode stock="Portra 400" frame={12} />
              <DxEdgeCode stock="Portra 400" frame={13} />
            </div>
          </Stage>
        </Specimen>
        <Specimen
          name="Photo credits"
          source="film/photoCredits.ts · creditFor"
          notes="Who took the film photos, as Instagram handles: a default for each photo set, and per-stock overrides. Kept for a later credits feature."
        >
          {credits.map((c) => (
            <Stage key={c.state} state={c.state}>
              <a href={c.href} className={`${styles.demoLink} ${styles.creditHandle}`} target="_blank" rel="noreferrer">{c.handle}</a>
            </Stage>
          ))}
        </Specimen>
      </div>
      <div className={styles.sectionSpecimens}>
        <Specimen
          name="Removed, kept in git"
          source="git show <commit>^:<file>"
          notes="Deleted from the code, so they can't be shown live. Each commit below removed it; the command under it prints the last version."
          wide
        >
          <Stage state="Restore from history">
            <ul className={styles.removedList}>
              {REMOVED.map((r) => (
                <li key={r.name} className={styles.removedItem}>
                  <span className={styles.metaName}>{r.name}</span>
                  <span className={styles.metaUse}>{r.was}</span>
                  <code className={styles.source}>git show {r.commit}^:{r.file}</code>
                </li>
              ))}
            </ul>
          </Stage>
        </Specimen>
      </div>
    </>
  );
}
