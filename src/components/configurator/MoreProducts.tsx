// MoreProducts.tsx
// The "More at the lab" strip under each configurator. Each card is the same
// ProductCard the /film and /video grids use, in a fixed four-up grid rather
// than an arrow-paged scroller, since the picker only ever surfaces four.
//
// Which four is decided by pickMoreProducts (moreProductsData.ts): the strip is
// a cross-sell, so it leads with a service the visitor isn't already looking at.
// The picker is pure, so this renders identically on the server and on
// hydration even though the configurators mount it as a client component and
// re-pick when the TYPE row switches family.

import ProductCardLink from "@/components/page/ProductCard";
import { pickMoreProducts } from "./moreProductsData";
import styles from "./MoreProducts.module.css";

export default function MoreProducts({
  family,
  heading = "More at the lab",
}: {
  /** The film stock slug or video category slug being configured — excluded
      from the row, and the seed for which products it surfaces. */
  family: string;
  heading?: string;
}) {
  const products = pickMoreProducts(family);
  if (products.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="more-at-the-lab">
      <h2 className={`heading-display ${styles.heading}`} id="more-at-the-lab">
        {heading}
      </h2>

      <div className={styles.grid}>
        {products.map((p) => (
          <ProductCardLink key={p.href + p.title} card={p} />
        ))}
      </div>
    </section>
  );
}
