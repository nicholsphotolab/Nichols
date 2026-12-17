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
import { COLORS, COMPONENT_SECTIONS, EASINGS, SPACING, TYPE_SCALE } from "./libraryTokens";
import { PageSections, SmallPieces } from "./LibraryComponents";
import styles from "./LibraryPage.module.css";

const SECTIONS = [
  { id: "colour", label: "Colour" },
  { id: "type", label: "Type" },
  { id: "spacing", label: "Spacing & grid" },
  { id: "motion", label: "Motion" },
  { id: "images", label: "Image ratios" },
  { id: "utilities", label: "Utilities" },
  ...COMPONENT_SECTIONS,
];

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
          <nav aria-label="Library sections" className={styles.toc}>
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className={`${styles.tocLink} reveal-on-hover`}>
                {s.label}
                <span className="reveal-arrow" aria-hidden="true">↓</span>
              </a>
            ))}
          </nav>
        </header>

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

        <Section id="pieces" label="Small pieces" intro="The controls the pages are built from, live and clickable. Each shows the states you can set (chosen, on, off, disabled) side by side; hover over any of them to see the hover state.">
          <SmallPieces />
        </Section>

        <Section id="sections" label="Sections" intro="Whole blocks as they appear on the pages, filled with the site's real content.">
          <PageSections />
        </Section>
        <span id="library-end" />
      </main>
    </>
  );
}
