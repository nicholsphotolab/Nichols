// About page. Draft copy: every fact here is already stated elsewhere on the
// site (route descriptions, FAQ "General", footer contact) — no new claims.
// The lab's own story (history, people) still needs to come from the shop.

import Nav from "@/components/layout/Nav";
import PageHero from "@/components/page/PageHero";
import Link from "@/components/SmartLink";
import page from "@/components/page/Page.module.css";
import info from "@/components/page/InfoSections.module.css";
import { CONTACT, MAPS_URL } from "@/lib/site";

const SERVICES = [
  { href: "/film", label: "Film developing", detail: "C-41, black & white and E-6" },
  { href: "/prints", label: "Prints", detail: "Up to 60×96 inches, mounting and framing" },
  { href: "/video", label: "Video & reels", detail: "Tapes, discs and film reels to digital" },
  { href: "/passport", label: "Passport photos", detail: "Walk-in, US and international" },
];

const HOURS = [
  { label: "Monday–Friday", detail: "9AM–5PM" },
  { label: "Passport photos", detail: "Monday–Friday, 9AM–4PM" },
  { label: "Weekends & major holidays", detail: "Closed" },
];

export default function AboutPage() {
  return (
    <>
      <Nav activeHref="/about" />

      <main id="main" tabIndex={-1} className={`${page.page} ${page.roomy}`}>
        <PageHero
          label="About"
          title="About"
          // A's left side bearing is close to zero; measure it from the
          // ABC Areal file like the other heroes if the ink looks off.
          titleBearing={0.01}
          image="/About-Hero.webp"
          description="A film lab in Salt Lake City. We develop, scan and print in-house, so your whole order can stay with us from a single drop-off."
          descriptionSpan={8}
        />

        <div className={info.sections}>
          <section className={info.section}>
            <h2 className={info.heading}>What we do</h2>
            <div className={info.body}>
              <ul className={info.rows}>
                {SERVICES.map((row) => (
                  <li key={row.href} className={info.row}>
                    <Link href={row.href} className={`${info.rowLabel} reveal-on-hover`}>
                      {row.label}<span className="reveal-arrow" aria-hidden="true">↗</span>
                    </Link>
                    <span className={info.rowDetail}>{row.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className={info.section}>
            <h2 className={info.heading}>Visit</h2>
            <div className={info.body}>
              <p>
                {CONTACT.addressLine1}, {CONTACT.addressLine2}. Walk-ins are
                welcome, and we accept mail-in film. Call us to talk through
                shipping for your order.
              </p>
              <ul className={info.rows}>
                {HOURS.map((row) => (
                  <li key={row.label} className={info.row}>
                    <span className={info.rowLabel}>{row.label}</span>
                    <span className={info.rowDetail}>{row.detail}</span>
                  </li>
                ))}
              </ul>
              <div className={info.actions}>
                <Link href={MAPS_URL} className="reveal-on-hover" target="_blank" rel="noopener noreferrer">
                  Get directions<span className="reveal-arrow" aria-hidden="true">↗</span>
                </Link>
                <Link href={`tel:${CONTACT.phoneTel}`} className="reveal-on-hover">
                  Call {CONTACT.phoneDisplay}<span className="reveal-arrow" aria-hidden="true">↗</span>
                </Link>
                <Link href="/faq" className="reveal-on-hover">
                  Read the FAQ<span className="reveal-arrow" aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
