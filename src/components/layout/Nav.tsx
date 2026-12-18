import Link from "@/components/SmartLink";
import { NAV_ITEMS, ORDER_URL } from "@/lib/site";
import CartButton from "@/order/CartButton";
import MobileMenu from "./MobileMenu";
import NavBar from "./NavBar";
import styles from "./Nav.module.css";

// Above 900px the bar carries these four links in place of MENU. About and
// FAQ stay in the footer (and About in the phone/tablet menu).
const BAR_HREFS = ["/film", "/prints", "/video", "/passport"];
const BAR_ITEMS = NAV_ITEMS.filter((item) => BAR_HREFS.includes(item.href));

export default function Nav({
  activeHref,
  solid,
  solidAfter,
}: {
  activeHref?: string;
  /** Pin the solid white bar from the top (pages without a dark hero). */
  solid?: boolean;
  /** Scroll distance before the solid bar snaps in, if not the default. */
  solidAfter?: () => number;
}) {
  return (
    <>
      {/* The bar is a real flex container; its height comes from its padding
          + the content. The brand mark is rendered globally by
          <BrandLogoSwitch /> in RootLayout.tsx (HeroLogo on home, NavBrand
          elsewhere) and is centered here (NavBrand.module.css) rather than
          left-aligned — a spacer still reserves its slot and sets the
          content height the padding wraps. Above 900px primary navigation is
          the inline link list at the bar's left edge; at and below 900px it's
          the MENU control MobileMenu.tsx renders as a fixed element, opening
          a full-screen panel (MENU is hidden above 900px). */}
      {/* First in source so MENU — the bar's left-most control where it shows —
          comes before the cart and ORDER PRINTS in tab order, matching how the
          bar reads. Stacking is set by explicit z-indexes, not source order. */}
      <MobileMenu activeHref={activeHref} />

      <NavBar solid={solid} solidAfter={solidAfter}>
        <nav className={styles.links} aria-label="Primary">
          {BAR_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.link} ${
                item.href === activeHref ? styles.active : ""
              }`}
              aria-current={item.href === activeHref ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <span className={styles.brandSlot} aria-hidden="true" />

        {/* Same reveal gesture as the global reveal-arrow utility, but local: that
            one keeps the arrow's space reserved at all times, which would hold
            this label off-centre inside its fixed-width box. See Nav.module.css. */}
        <Link className={styles.cta} href={ORDER_URL}>
          order prints
          <span className={styles.ctaArrow} aria-hidden="true">↗</span>
        </Link>

        <CartButton solid={solid} />
      </NavBar>
    </>
  );
}
