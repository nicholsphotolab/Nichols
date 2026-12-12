import Nav from "@/components/layout/Nav";
import FilmOrbitHero from "./FilmOrbitHero";
import type { OrbitPhoto } from "./orbitPhotos";
import ProductGrid from "@/components/page/ProductGrid";
import ProcessSteps from "@/components/page/ProcessSteps";
import { FILM_CARDS, FILM_STEPS } from "./filmPageContent";
import orbitPhotosData from "@/data/generated/filmOrbitPhotos.json";
import page from "@/components/page/Page.module.css";

// The orbit photos are generated at build/dev-server start by
// scripts/generateStaticData.ts: every distinct photo under public/FILM/,
// resized into public/orbit/ — see that script and orbitPhotos.ts.
const orbitPhotos: OrbitPhoto[] = orbitPhotosData;

export default function FilmPage() {
  return (
    <>
      <Nav activeHref="/film" solid />

      <main id="main" tabIndex={-1} className={page.page}>
        <FilmOrbitHero photos={orbitPhotos} />

        <ProductGrid
          id="film-services"
          heading="Film Development & Scans"
          label="Film development & scans"
          itemsLabel="film stocks"
          cards={FILM_CARDS}
        />

        <ProcessSteps
          steps={FILM_STEPS}
          intro={
            <>
              We develop and scan everything in-house — nothing is sent out to a
              third party. Every roll is inspected by hand, by people who&apos;ve
              spent years doing exactly this.
            </>
          }
        />
      </main>
    </>
  );
}
