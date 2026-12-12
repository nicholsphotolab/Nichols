import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Nav from "@/components/layout/Nav";
import { GALLERY, PRODUCTS } from "./roesData";
import { connect, getBus, loadCss, loadScript, safeStringify, unloadCss } from "./roesBus";
import { startAddons } from "./addons";
import { startCropGrid } from "./cropGrid";
import { startEditGuard } from "./editGuard";
import { startFineZoom } from "./fineZoom";
import addons from "./addons.module.css";
import styles from "./RoesTestPage.module.css";

const API_KEY = import.meta.env.VITE_ROES_API_KEY as string | undefined;

type CartEntry = { key: number; item: unknown };

// ROES loads a product asynchronously. Sending set_images before the product is
// in place reaches a workspace with no productView ("undefined is not an object
// (evaluating 'u.value.productView.packageimagemode')"). So images wait for the
// next workspace_changed (fired once the product shows), with a timeout fallback.
let imagesTimer: number | undefined;
let imagesPending = false;
function sendImagesSoon() {
  imagesPending = true;
  window.clearTimeout(imagesTimer);
  imagesTimer = window.setTimeout(flushImages, 2000);
}
function flushImages() {
  if (!imagesPending) return;
  imagesPending = false;
  window.clearTimeout(imagesTimer);
  console.log("[roes] set_images");
  getBus()?.emit("set_images", GALLERY);
}
let nextKey = 1;

// Evaluation only: ROES editor + product switcher + a bare cart that shows the
// raw add_to_cart payload. No upload, checkout or payment.
export default function RoesTestPage() {
  const [params] = useSearchParams();
  const product = PRODUCTS.find((p) => p.id === params.get("size"));
  const [cart, setCart] = useState<CartEntry[]>([]);
  const themeRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  // Edit-to-move applies on phones only (the site's 700px breakpoint). On wider
  // screens there is no Edit button and the photo can always be moved.
  const [mobile, setMobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 700px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 700px)");
    const on = () => setMobile(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const [editToggled, setEditing] = useState(false);
  const editing = !mobile || editToggled;
  const editingRef = useRef(true);
  editingRef.current = editing;
  const loaded = useRef(false);
  const printSize = product?.label.match(/^\d+(?:\.\d+)?x\d+(?:\.\d+)?/)?.[0];

  // Page 2 (?size=<id>) shows the editor for that size. The editor stays mounted
  // but hidden on page 1, so ROES is already loaded when a size is chosen.
  const showProduct = (p: { id: string; label: string; productpath?: string }) => {
    console.log("[roes] set product", p.id, p.label);
    getBus()?.emit("roes_set_product", { _id: p.id, ...(p.productpath ? { productpath: p.productpath } : {}) });
    sendImagesSoon();
  };
  const productRef = useRef(product);
  productRef.current = product;
  useEffect(() => {
    if (product && loaded.current) showProduct(product);
  }, [product]);

  // Style leak containment, only while mounted: ROES style.css sets
  // html/body { height: 100%; overflow: hidden }, which would lock page scroll.
  useEffect(() => {
    loadCss();
    const fix = document.createElement("style");
    fix.id = "roes-containment";
    fix.textContent = "html{height:auto!important;overflow:auto!important}body{height:auto!important;overflow:visible!important}";
    document.head.appendChild(fix);
    loadScript();
    // Compact nav (Figma node 3076:3660), applied only while this page is up.
    document.documentElement.dataset.roesNav = "";
    return () => {
      unloadCss();
      fix.remove();
      delete document.documentElement.dataset.roesNav;
    };
  }, []);

  useEffect(() => {
    if (!API_KEY) return;
    return connect(API_KEY, {
      onConfigLoaded: () => {
        loaded.current = true;
        showProduct(productRef.current ?? PRODUCTS[0]);
      },
      onAddToCart: (item) => setCart((c) => [...c, { key: nextKey++, item }]),
      onWorkspaceChanged: (p) => {
        console.log("[roes] workspace_changed", p);
        flushImages();
      },
    });
  }, []);

  // Moving or zooming the photo needs Edit. Registered before the crop grid so it
  // can stop events first.
  useEffect(
    () => (themeRef.current ? startEditGuard(themeRef.current, () => editingRef.current) : undefined),
    [],
  );

  // A different size starts with editing off.
  useEffect(() => setEditing(false), [product]);

  // Add-on cards for the Mounting, Spray and Texture groups.
  useEffect(() => (themeRef.current ? startAddons(themeRef.current) : undefined), []);

  // 3x3 guide over the print while zooming or dragging.
  useEffect(
    () => (themeRef.current && gridRef.current ? startCropGrid(themeRef.current, gridRef.current) : undefined),
    [],
  );

  // Finer zoom steps. Registered after the edit guard and the crop grid, which
  // read the same events (see fineZoom.ts).
  useEffect(
    () => (themeRef.current ? startFineZoom(themeRef.current, () => editingRef.current) : undefined),
    [],
  );

  useEffect(() => {
    const bus = getBus();
    cart.forEach(({ key, item }) =>
      bus?.emit("roes_render_orderitem_thumbnail", {
        order_item: item,
        div_id: `roes-cart-${key}`,
        svgwidth: "100px",
        svgheight: "100px",
      }),
    );
  }, [cart]);

  return (
    <>
      <Nav activeHref="/roes-test" solid />
      <main id="main" tabIndex={-1} className={styles.page}>
        {!product && (
          <>
            <h1 className={styles.title}>ROES test</h1>
            <p className={styles.note}>
              Evaluation only: ROES Web Components against the Nichols test catalog. No upload, checkout or payment.
            </p>
            {!API_KEY && <p role="alert">Set VITE_ROES_API_KEY in .env.local and restart the dev server.</p>}
            <hr className={styles.divider} />
          </>
        )}
        {!product && (
          <>
            <h2 className={styles.step}>Choose a size</h2>
            <ul className={styles.sizes} aria-label="Sizes">
              {PRODUCTS.map((p) => (
                <li key={p.id}>
                  <Link className={styles.size} to={{ search: `?size=${p.id}` }}>
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        {product && (
          <div className={styles.topRow}>
            <Link className={styles.back} to={{ search: "" }} aria-label="Back to all sizes">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M20 12H4M11 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
              </svg>
            </Link>
            {mobile && (
              <button
                type="button"
                className={styles.edit}
                aria-pressed={editToggled}
                onClick={() => setEditing((v) => !v)}
              >
                {editToggled ? "Done" : "Edit"}
              </button>
            )}
          </div>
        )}

        {/* Mount point first; the bundle script is injected after this renders. */}
        <div className={styles.editorFrame} data-parked={product ? undefined : ""}>
          <div className={`${styles.theme} ${addons.root}`} ref={themeRef} data-print-size={printSize} data-editing={mobile && editToggled ? "" : undefined}>
            {/* The bundle never creates #roes-web (checked: the string is absent from
                roesWebComponents.js). style.css defines the variables and layout on it,
                so the host page has to provide it. */}
            <div id="roes-web">
              <div id="roes-order-item-editor" />
            </div>
            <div ref={gridRef} className={styles.cropGrid} aria-hidden="true" />
          </div>
        </div>

        {product && <hr className={styles.divider} />}
        <section aria-labelledby="roes-cart-h" hidden={!product} className={styles.cart}>
          <h2 id="roes-cart-h" className={styles.cartTitle}>Cart ({cart.length})</h2>
          {cart.length === 0 && <p>Nothing yet. Add an item in the editor.</p>}
          <ul className={styles.cartList}>
            {cart.map(({ key, item }, i) => (
              <li key={key} className={styles.cartItem}>
                <div className={styles.cartRow}>
                  <div id={`roes-cart-${key}`} className={styles.cartThumb} aria-hidden="true" />
                  <span>Item {i + 1}</span>
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`Remove item ${i + 1} from cart`}
                    onClick={() => setCart((c) => c.filter((e) => e.key !== key))}
                  >
                    Remove
                  </button>
                </div>
                <details>
                  <summary>Raw orderItem JSON</summary>
                  <pre className={styles.json}>{safeStringify(item)}</pre>
                </details>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
