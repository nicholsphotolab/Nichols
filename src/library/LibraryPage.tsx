// LibraryPage.tsx
// /library — the visual component library. A hidden page (not in the nav,
// sitemap or search results; see routeMeta.ts) that shows the design system
// with the site's real tokens and components, so it can't drift from the
// live site.
//
// Sections: Foundations (colour, type, spacing & grid, motion, image ratios,
// utilities), then Components (small pieces and full page sections, rendered
// live from LibraryComponents.tsx).

import { useState } from "react";
import Nav from "@/components/layout/Nav";
import page from "@/components/page/Page.module.css";
import { COLORS, EASINGS, SPACING, TYPE_SCALE } from "./libraryTokens";
import { ComponentsTab, FaqTab, FilmTab, OrderTab, UnusedTab, VideoTab } from "./LibraryComponents";
import styles from "./LibraryPage.module.css";

// One tab per CSS folder, so each set of styles sits under its own name.
// "global" is the foundations (tokens, utilities) that every folder uses.
type TabDef = { id: string; label: string; title: string; intro: string; files?: string[] };
const TABS: TabDef[] = [
  { id: "global", label: "Global", title: "Global", intro: "The foundations every page uses: tokens, type, grid, motion and shared utilities." },
  { id: "film", label: "Film", title: "Film", intro: "Film page controls and the film configurator." },
  { id: "video", label: "Video", title: "Video", intro: "The video transfer pages and their configurators." },
  { id: "passport", label: "Passport", title: "Passport", intro: "Passport photo packages.", files: ["passport/PassportPackages.module.css"] },
  { id: "faq", label: "FAQ", title: "FAQ", intro: "Question and answer layouts from the FAQ page." },
  { id: "quote", label: "Quote", title: "Quote", intro: "The quote request form.", files: ["quote/QuotePage.module.css"] },
  { id: "order", label: "Order", title: "Order", intro: "The cart, the printable order sheet and the added-to-order band." },
  { id: "home", label: "Home", title: "Home", intro: "The home page hero and intro.", files: ["home/Hero.module.css", "home/HomeIntro.module.css"] },
  { id: "components", label: "Components", title: "Components", intro: "Shared pieces used across pages: controls, layout and page sections." },
  { id: "roes", label: "ROES", title: "ROES", intro: "The ROES test page and its add-ons.", files: ["roes/RoesTestPage.module.css", "roes/addons.module.css"] },
  { id: "unused", label: "Unused", title: "Unused", intro: "Components on no page today, kept as a record in case they come back." },
];

const PANELS: Record<string, () => React.ReactNode> = {
  film: () => <FilmTab />,
  video: () => <VideoTab />,
  faq: () => <FaqTab />,
  order: () => <OrderTab />,
  components: () => <ComponentsTab />,
  unused: () => <UnusedTab />,
};

function Section({ id, label, intro, children }: { id: string; label: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-h`}>
      <header className={styles.sectionHead}>
        <h2 id={`${id}-h`} className={styles.sectionTitle}>{label}</h2>
        {intro && <p className={styles.sectionIntro}>{intro}</p>}
      </header>
      {children}
    </section>
  );
}

function Token({ children }: { children: React.ReactNode }) {
  return <code className={styles.token}>{children}</code>;
}

function MotionDemo({ token, curve, use, ms }: (typeof EASINGS)[number]) {
  const [on, setOn] = useState(false);
  return (
    <div className={styles.motionRow}>
      <button
        type="button"
        className={styles.motionTrack}
        onClick={() => setOn((v) => !v)}
        aria-label={`Play ${token}`}
      >
        <span
          className={styles.motionDot}
          style={{
            transitionTimingFunction: `var(${token})`,
            transitionDuration: `${ms}ms`,
            left: on ? "calc(100% - 24px)" : "0px",
          }}
        />
      </button>
      <div className={styles.meta}>
        <Token>{token}</Token>
        <span className={styles.metaValue}>{curve}</span>
        <span className={styles.metaUse}>{use}</span>
      </div>
    </div>
  );
}

export default function LibraryPage() {
  const [active, setActive] = useState("global");
  const activeTab = TABS.find((t) => t.id === active) ?? TABS[0];

  // Arrow keys, Home and End move between tabs (roving focus, per the WAI tabs pattern).
  function onTabKey(e: React.KeyboardEvent, i: number) {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(TABS[next].id);
    document.getElementById(`tab-${TABS[next].id}`)?.focus();
  }

  return (
    <>
      <Nav activeHref="/library" solid />
      <main id="main" tabIndex={-1} className={`${page.page} ${page.roomy} ${styles.library}`}>
        <header className={styles.intro}>
          <p className={styles.kicker}>Nichols Photo Lab</p>
          <h1 className={styles.title}>Library</h1>
          <p className={styles.lead}>
            The design system behind the site: every colour, type style, spacing rule and motion curve,
            drawn from the same tokens the live pages use.
          </p>
          <div role="tablist" aria-label="Library tabs" className={styles.tabs}>
            {TABS.map((t, i) => (
              <button
                key={t.id}
                id={`tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={active === t.id}
                aria-controls="library-panel"
                tabIndex={active === t.id ? 0 : -1}
                className={`${styles.tab} ${active === t.id ? styles.tabOn : ""}`}
                onClick={() => setActive(t.id)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </header>

        <div role="tabpanel" id="library-panel" aria-labelledby={`tab-${active}`} tabIndex={-1}>
        {active === "global" && (
          <>
        <Section id="colour" label="Colour" intro="Seven colours. Paper white and black do almost all the work; darkroom red is saved for what's clickable or chosen.">
          <div className={styles.swatches}>
            {COLORS.map((c) => (
              <div key={c.token} className={styles.swatch}>
                <div
                  className={styles.swatchChip}
                  style={{ background: `var(${c.token})`, color: c.dark ? "var(--paper-white)" : "var(--black)" }}
                >
                  <span>Aa</span>
                </div>
                <div className={styles.meta}>
                  <span className={styles.metaName}>{c.name}</span>
                  <Token>{c.token}</Token>
                  <span className={styles.metaValue}>{c.hex}</span>
                  <span className={styles.metaUse}>{c.use}</span>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="type" label="Type" intro="ABC Areal Variable at two weights, 400 and 700. Numbers are always tabular lining figures so prices line up.">
          <div className={styles.heroType}>
            <span className={styles.heroWord}>FILM</span>
            <div className={styles.meta}>
              <span className={styles.metaName}>Hero wordmark</span>
              <Token>--hero-type-size</Token>
              <span className={styles.metaValue}>700 · −0.02em · uppercase</span>
              <span className={styles.metaUse}>One size for every page title, so FILM fills half the grid</span>
            </div>
          </div>
          <div className={styles.typeList}>
            {TYPE_SCALE.map((t) => (
              <div key={t.name} className={styles.typeRow}>
                <div className={styles.meta}>
                  <span className={styles.metaName}>{t.name}</span>
                  <span className={styles.metaValue}>
                    {t.size} · {t.weight} · {t.tracking}{t.upper ? " · uppercase" : ""}
                  </span>
                  <span className={styles.metaUse}>{t.use}</span>
                </div>
                <p
                  className={styles.typeSample}
                  style={{
                    fontSize: t.size,
                    fontWeight: t.weight,
                    letterSpacing: t.tracking,
                    textTransform: t.upper ? "uppercase" : "none",
                  }}
                >
                  {t.sample}
                </p>
              </div>
            ))}
          </div>
          <div className={styles.numerals}>
            <span>$12.00</span><span>$108.50</span><span>$7.25</span>
            <span className={styles.metaUse}>Tabular figures: every digit the same width</span>
          </div>
        </Section>

        <Section id="spacing" label="Spacing & grid" intro="Twelve columns with 24px gutters at every screen size. Press G on any page in dev to overlay the grid.">
          <div className={styles.gridDemo} aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className={styles.gridCol}><span>{i + 1}</span></div>
            ))}
            <div className={styles.gridSpan} style={{ gridColumn: "1 / 7" }}>span 6</div>
            <div className={styles.gridSpan} style={{ gridColumn: "7 / 13" }}>span 6</div>
            <div className={styles.gridSpan} style={{ gridColumn: "1 / 9" }}>span 8 (FAQ text)</div>
            <div className={styles.gridSpan} style={{ gridColumn: "1 / 5" }}>span 4</div>
            <div className={styles.gridSpan} style={{ gridColumn: "5 / 9" }}>span 4</div>
            <div className={styles.gridSpan} style={{ gridColumn: "9 / 13" }}>span 4</div>
          </div>
          <div className={styles.tokenTable}>
            {SPACING.map((s) => (
              <div key={s.token} className={styles.tokenRow}>
                <Token>{s.token}</Token>
                <span className={styles.metaValue}>{s.value}</span>
                <span className={styles.metaUse}>{s.use}</span>
              </div>
            ))}
            <div className={styles.tokenRow}>
              <code className={styles.token}>700px</code>
              <span className={styles.metaValue}>Breakpoint</span>
              <span className={styles.metaUse}>Phone layout: 16px gutters, stacked sections</span>
            </div>
          </div>
        </Section>

        <Section id="motion" label="Motion" intro="Three curves. Tap a track to play it. All motion switches off for people who ask their device to reduce it.">
          <div className={styles.motionList}>
            {EASINGS.map((e) => <MotionDemo key={e.token} {...e} />)}
          </div>
        </Section>

        <Section id="images" label="Image ratios" intro="Every image takes the shape of the front rectangle in the Nichols logo, about 3:4, unless a component says otherwise.">
          <div className={styles.ratios}>
            <figure className={styles.ratio}>
              <div className={styles.ratioBox} style={{ aspectRatio: "var(--image-ratio)" }} />
              <figcaption className={styles.meta}>
                <Token>--image-ratio</Token>
                <span className={styles.metaValue}>15.19 : 20.31 portrait</span>
                <span className={styles.metaUse}>The default for every image</span>
              </figcaption>
            </figure>
            <figure className={`${styles.ratio} ${styles.ratioWide}`}>
              <div className={styles.ratioBox} style={{ aspectRatio: "var(--image-ratio-wide)" }} />
              <figcaption className={styles.meta}>
                <Token>--image-ratio-wide</Token>
                <span className={styles.metaValue}>20.31 : 15.19 landscape</span>
                <span className={styles.metaUse}>The same rectangle turned on its side</span>
              </figcaption>
            </figure>
          </div>
        </Section>

        <Section id="utilities" label="Utilities" intro="Shared classes from globals.css that any component can use.">
          <div className={styles.utilities}>
            <div className={styles.utility}>
              <div className={styles.utilityStage}>
                <a href="#utilities" className={`${styles.demoLink} reveal-on-hover`}>
                  Hover me<span className="reveal-arrow" aria-hidden="true">↗</span>
                </a>
              </div>
              <div className={styles.meta}>
                <Token>.reveal-on-hover + .reveal-arrow</Token>
                <span className={styles.metaUse}>Arrow slides in on hover or keyboard focus; text never shifts</span>
              </div>
            </div>
            <div className={styles.utility}>
              <div className={styles.utilityStage}>
                <span className={styles.focusDemo}>Focused</span>
              </div>
              <div className={styles.meta}>
                <Token>:focus-visible</Token>
                <span className={styles.metaValue}>2px darkroom red · 3px offset</span>
                <span className={styles.metaUse}>Shown on keyboard focus only, never on click</span>
              </div>
            </div>
            <div className={styles.utility}>
              <div className={styles.utilityStage}>
                <span className={styles.skipDemo}>Skip to content</span>
              </div>
              <div className={styles.meta}>
                <Token>.skip-link</Token>
                <span className={styles.metaUse}>First Tab stop on every page; hidden until focused</span>
              </div>
            </div>
          </div>
        </Section>

          </>
        )}
        {active !== "global" && (
          <Section id="tab-content" label={activeTab.title} intro={activeTab.intro}>
            {PANELS[active]?.() ?? (
              <p className={styles.sectionIntro}>
                {activeTab.files
                  ? `No specimens yet. Styles: ${activeTab.files.join(", ")}.`
                  : "No specimens yet. This folder has no styles of its own."}
              </p>
            )}
          </Section>
        )}
        </div>
      </main>
    </>
  );
}
