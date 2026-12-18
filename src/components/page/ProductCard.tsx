// ProductCard.tsx
// The product card shared by the film and video grids (ProductGrid) and the
// "More at the lab" strip: a bracketed tag above a square photo (or a grey block
// when there's no shot yet), then the format name and price. Its width and
// place in a row come from the parent through className.

import Image from "@/components/Image";
import Link from "@/components/SmartLink";
import { withBasePath } from "@/lib/basePath";
import styles from "./ProductCard.module.css";

export type ProductCard = {
  /** Bracketed eyebrow above the photo — the process (C-41) or category. */
  tag: string;
  /**
   * Format name under the photo. Written in mixed case for screen readers
   * (all-caps text can be read letter by letter); the CSS uppercases it.
   */
  title: string;
  priceLine: string;
  /** Path relative to /public, or null for the solid placeholder tile. */
  image: string | null;
  /** Deep link to the configurator, with ?format= preselecting the pill. */
  href: string;
  /** Film stock or video category slug — groups cards for the cross-sell. */
  family: string;
};

export default function ProductCardLink({ card, className }: { card: ProductCard; className?: string }) {
  return (
    <Link href={card.href} className={className ? `${styles.card} ${className}` : styles.card}>
      <span className={styles.cardTag}>[{card.tag}]</span>
      <div className={styles.cardImage} aria-hidden="true">
        {card.image ? (
          <Image
            src={withBasePath(card.image)}
            alt=""
            fill
            className={styles.cardImg}
            sizes="(max-width: 900px) 45vw, 25vw"
          />
        ) : (
          <div className={styles.cardImageFill} />
        )}
      </div>
      <div className={styles.cardText}>
        <h3 className={styles.cardFormat}>{card.title}</h3>
        <p className={styles.cardPrice}>{card.priceLine}</p>
      </div>
    </Link>
  );
}
