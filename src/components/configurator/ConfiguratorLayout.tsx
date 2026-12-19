// Shared layout for film and video estimates. The total always reflects
// the same selection as the itemized breakdown.
import { useState, type ReactNode } from "react";
import { formatUSD, type LineItem } from "@/order/orderPricing";
import { InfoModal, RowLabel } from "./ConfiguratorControls";
import MoreProducts from "./MoreProducts";
import styles from "./Configurator.module.css";

/** One option row: its label (with the ↗ explainer) over its control. */
export function OptionRow({
  label,
  explain,
  children,
}: {
  label: string;
  /** The `explain` ConfiguratorLayout hands to `rows`. */
  explain: (label: string) => void;
  children: ReactNode;
}) {
  return (
    <div className={styles.row}>
      <RowLabel label={label} onExplain={explain} />
      {children}
    </div>
  );
}

export default function ConfiguratorLayout({
  gallery,
  title,
  blurb,
  rows,
  extras,
  breakdown,
  notice,
  infoCopy,
  family,
}: {
  /** A ConfiguratorGallery. */
  gallery: ReactNode;
  title: string;
  blurb: string;
  /**
   * The option rows. Called with `explain`, which each RowLabel's ↗ uses to
   * open the explainer modal for its row.
   */
  rows: (explain: (label: string) => void) => ReactNode;
  /** Optional block between the option rows and the estimate (film's extras). */
  extras?: ReactNode;
  breakdown: LineItem[];
  /** Red caveat under the ESTIMATED TOTAL heading. */
  notice: string;
  /** Explainer copy keyed by row label. */
  infoCopy?: Record<string, string>;
  /** Film stock or video category slug — seeds the cross-sell row. */
  family: string;
}) {
  // Which row's explainer is open, by row label. Null closes the modal.
  const [infoRow, setInfoRow] = useState<string | null>(null);

  const total = breakdown.reduce((sum, item) => sum + item.amount, 0);

  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      <div className={styles.layout}>
        {gallery}

        <div className={styles.body}>
          <header className={styles.header}>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.blurb}>{blurb}</p>
          </header>

          <hr className="rule-black" />

          <div className={styles.rows}>{rows(setInfoRow)}</div>

          <hr className="rule-black" />

          {extras && (
            <>
              {extras}
              <hr className="rule-black" />
            </>
          )}

          {/* Itemized estimate */}
          <div className={styles.total}>
            <div className={styles.totalHead}>
              <div className={styles.totalLabel} aria-live="polite" aria-atomic="true">
                <span>Estimated total</span>
                <span>{formatUSD(total)}</span>
              </div>
              <p className={styles.noticeText}>{notice}</p>
            </div>
            <div className={styles.breakdown}>
              {breakdown.map((item) => (
                <div className={styles.lineItem} key={item.name}>
                  <span className={styles.lineLabel}>
                    <span className={styles.lineName}>{item.name}</span>
                    {item.sub && <span className={styles.lineSub}>{item.sub}</span>}
                  </span>
                  <span className={styles.lineAmount}>{formatUSD(item.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <InfoModal label={infoRow} onClose={() => setInfoRow(null)} copy={infoCopy} />

      {/* Cross-sell: leads with a service they aren't already looking at, and
          is the way to reach the other stocks/categories. */}
      <MoreProducts family={family} />
    </main>
  );
}
