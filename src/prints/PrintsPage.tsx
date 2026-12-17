// Prints page. Draft copy: every fact here is already stated elsewhere on the
// site (FAQ "Prints & Orders", footer contact) — no new claims. Swap in final
// copy and any pricing once it's settled.

import Nav from "@/components/layout/Nav";
import PageHero from "@/components/page/PageHero";
import Link from "@/components/SmartLink";
import page from "@/components/page/Page.module.css";
import info from "@/components/page/InfoSections.module.css";
import { CONTACT, ORDER_URL } from "@/lib/site";

const WHAT_WE_PRINT = [
  { label: "From your negatives", detail: "Developed, scanned and printed in-house" },
  { label: "From scans or digital files", detail: "USB drive, memory card or email" },
  { label: "Large format", detail: "Up to 60×96 inches" },
];

export default function PrintsPage() {
  return (
    <>
      <Nav activeHref="/prints" />

      <main id="main" tabIndex={-1} className={`${page.page} ${page.roomy}`}>
        <PageHero
          label="Prints"
          title="Prints"
          titleBearing={0.078}
          image="/Prints-Hero.webp"
          description="Prints from your negatives, scans or digital files, made in-house on Fuji Professional paper, up to 60×96 inches."
          descriptionSpan={8}
        />

        <div className={info.sections}>
          <section className={info.section}>
            <h2 className={info.heading}>What we print</h2>
            <div className={info.body}>
              <ul className={info.rows}>
                {WHAT_WE_PRINT.map((row) => (
                  <li key={row.label} className={info.row}>
                    <span className={info.rowLabel}>{row.label}</span>
                    <span className={info.rowDetail}>{row.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className={info.section}>
            <h2 className={info.heading}>Paper &amp; finish</h2>
            <div className={info.body}>
              <p>
                Our standard paper is Fuji Professional Luster. Other finishes
                are available. Ask at the counter when you place your order.
              </p>
            </div>
          </section>

          <section className={info.section}>
            <h2 className={info.heading}>Mounting &amp; framing</h2>
            <div className={info.body}>
              <p>
                We mount on foam board, gatorfoam or masonite, and frame prints
                in-house. Bring your print, or have us make one, and we&rsquo;ll
                handle the rest.
              </p>
            </div>
          </section>

          <section className={info.section}>
            <h2 className={info.heading}>How to order</h2>
            <div className={info.body}>
              <p>
                Order online, bring a USB drive or memory card to the shop, or
                email your files ahead of time. For large orders, call us first
                at {CONTACT.phoneDisplay} so we can make sure your files are set
                up correctly.
              </p>
              <div className={info.actions}>
                <Link href={ORDER_URL} className="reveal-on-hover">
                  Order prints online<span className="reveal-arrow" aria-hidden="true">↗</span>
                </Link>
                <Link href="/quote" className="reveal-on-hover">
                  Get a quote<span className="reveal-arrow" aria-hidden="true">↗</span>
                </Link>
                <Link href={`tel:${CONTACT.phoneTel}`} className="reveal-on-hover">
                  Call {CONTACT.phoneDisplay}<span className="reveal-arrow" aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
