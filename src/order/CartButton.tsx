// CartButton.tsx
// The cart control at the right end of the nav bar. Opens the cart drawer. The
// count is quantities summed, not lines — two of the same roll reads as 2.
//
// Plain CART (n) text, no box: paper-white over a hero image, black once the
// solid paper-white bar snaps in.
//
// The swap runs off the html[data-nav-scrolled] attribute NavBar.tsx maintains,
// plus html[data-menu-open]. `solid` comes in as a prop as well: the pages that
// pin the solid bar from the top would otherwise paint a paper-white label on a
// paper-white bar for the frame before NavBar's effect had run.


import { useOrder } from "./OrderProvider";
import styles from "./CartButton.module.css";

export default function CartButton({ solid = false }: { solid?: boolean }) {
  const { count, openCart } = useOrder();

  return (
    <button
      type="button"
      className={`nav-control ${styles.cart}`}
      data-solid={solid ? "true" : undefined}
      data-empty={count === 0 ? "true" : undefined}
      onClick={openCart}
      aria-haspopup="dialog"
      aria-label={
        count === 0
          ? "Your order, empty"
          : `Your order, ${count} ${count === 1 ? "item" : "items"}`
      }
    >
      {/* The label carries no accessible text of its own — the button's
          aria-label already states the count, and announcing it twice is worse
          than not announcing it here. */}
      {/* Above 900px the label sits in a box that is a fixed width per digit
          count rather than one that hugs it — see the CSS. Capped at 3
          because that is where the space reserved in the bar runs out. */}
      <span
        className={`nav-label ${styles.chip}`}
        data-digits={Math.min(String(count).length, 3)}
        aria-hidden="true"
      >
        cart ({count})
      </span>
    </button>
  );
}
