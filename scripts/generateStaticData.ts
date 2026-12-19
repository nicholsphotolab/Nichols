// generateStaticData.ts
// The build-time filesystem work behind the film orbit hero (FilmPage.tsx)
// and the per-stock galleries (FilmStockPage.tsx) — a browser (and the
// prerendered static HTML) has no filesystem access, so this runs once up
// front (wired into vite.config.ts as a plugin, on both `vite dev` and
// `vite build`) and writes the results as JSON that the route components
// import like any other data module. For the orbit hero it also makes the
// resized copies of the photos (public/orbit/, not committed) with sharp.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STOCKS } from "../src/film/filmStocksData";
import type { FilmStock, StockGallery } from "../src/film/filmStocksData";
import { isBlackAndWhite, pickOrbitPhotos } from "../src/film/orbitPhotos";
import type { OrbitPhoto, PhotoFile } from "../src/film/orbitPhotos";

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + "/..";
const PUBLIC = path.join(ROOT, "public");
const OUT_DIR = path.join(ROOT, "src", "data", "generated");

const IMAGE_RE = /\.(jpe?g|png|webp)$/i;

function imagesIn(dir: string): string[] {
  try {
    return fs
      .readdirSync(dir)
      .filter((f) => !f.startsWith(".") && IMAGE_RE.test(f))
      .sort();
  } catch {
    return [];
  }
}

// Maps a size subfolder name to the stock's SIZE pill value. Case-insensitive
// and prefix-based, so "35mm" → "35MM" and "Disposable" → "DISPOSABLE CAMERA".
function sizeForFolder(folder: string, stock: FilmStock): string | undefined {
  const up = folder.toUpperCase();
  return stock.sizes.find((s) => s === up || s.startsWith(up));
}

// public/FILM/gallery/<slug>/ — one subfolder per film size (35mm/, 120/,
// Disposable/), sorted alphabetically within a folder. Loose images at the
// gallery root are shared product shots shown first for every size. The
// Sheet folder nests one level deeper — a subfolder per sheet size
// (Sheet/4x5, Sheet/5x7, Sheet/8x10) — keyed "SHEET/4X5" etc.
function galleryFor(slug: string, stock: FilmStock): StockGallery {
  const root = path.join(PUBLIC, "FILM", "gallery", slug);
  const base = `/FILM/gallery/${slug}`;

  const product = imagesIn(root).map((f) => `${base}/${encodeURIComponent(f)}`);

  let entries: fs.Dirent[] = [];
  try {
    entries = fs.readdirSync(root, { withFileTypes: true });
  } catch {
    // No gallery folder yet — fall through to the product-shot fallback.
  }

  const bySize: Record<string, string[]> = {};
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const size = sizeForFolder(entry.name, stock);
    if (!size) continue;
    const sizeDir = path.join(root, entry.name);
    const imgs = imagesIn(sizeDir).map(
      (f) => `${base}/${encodeURIComponent(entry.name)}/${encodeURIComponent(f)}`
    );
    if (imgs.length > 0) bySize[size] = imgs;

    if (size !== "SHEET") continue;
    let sheetEntries: fs.Dirent[] = [];
    try {
      sheetEntries = fs.readdirSync(sizeDir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const sub of sheetEntries) {
      if (!sub.isDirectory()) continue;
      const sheetSize = (stock.sheetSizes ?? []).find((s) => s === sub.name.toUpperCase());
      if (!sheetSize) continue;
      const sheetImgs = imagesIn(path.join(sizeDir, sub.name)).map(
        (f) =>
          `${base}/${encodeURIComponent(entry.name)}/${encodeURIComponent(sub.name)}/${encodeURIComponent(f)}`
      );
      if (sheetImgs.length > 0) bySize[`${size}/${sheetSize}`] = sheetImgs;
    }
  }
  return { product, bySize };
}

const PROCESS_RE = /^(C-?41|E-?6|B&W|BW)$/i;
const FORMAT_RE = /^(35MM|120|110|DISPOSABLE|SHEET.*|4X5|5X7|8X10)$/i;

// Each film photo's file is named from three underscore-separated parts —
// stock, process, format — in any order: "Portra 400_C-41_35MM.webp" and
// "35MM_C-41_Portra 400.webp" read the same. The process and format are
// recognised by shape; whatever's left is the stock. A trailing "-N"
// disambiguator before the extension is ignored. A photo the orbit picker
// knows is black and white (a `bw` folder) with no process in its name is
// still B&W.
function describePhoto(relPath: string): Pick<OrbitPhoto, "stock" | "process" | "format"> {
  const file = relPath.split("/").pop() ?? relPath;
  const base = file.replace(IMAGE_RE, "").replace(/-\d+$/, "");
  const parts = base
    .split("_")
    .map((part) => part.trim())
    .filter(Boolean);
  const processPart = parts.find((p) => PROCESS_RE.test(p)) ?? "";
  const format = parts.find((p) => FORMAT_RE.test(p)) ?? "";
  // "Cinestill800" → "Cinestill 800": a name run together with its speed
  // gets its space back (two or more letters, then two or more digits — so
  // "HP5" and "E100" stay whole).
  const stock = parts
    .filter((p) => p !== processPart && p !== format)
    .join(" ")
    .replace(/([A-Za-z]{2,})(\d{2,})/g, "$1 $2");
  // Filenames spell black & white "BW" — an "&" in a URL trips up Vite's
  // dev server — but it reads as B&W.
  let process = /^b&?w$/i.test(processPart) ? "B&W" : processPart;
  if (!process && isBlackAndWhite(relPath)) process = "B&W";
  return { stock, process, format };
}

// ---- Orbit hero photos ----------------------------------------------------

const FILM_DIR = path.join(PUBLIC, "FILM");
const ORBIT_PUBLIC_DIR = path.join(PUBLIC, "orbit");
// Part of every copy's name, so changing any of it makes new copies.
const ORBIT_SETTINGS = { edge: 800, quality: 80, format: "webp" } as const;
const COPY_NAME_RE = /^[0-9a-f]{20}\.webp(\.tmp)?$/;

function walkImages(dir: string, rel = ""): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const entryRel = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...walkImages(path.join(dir, entry.name), entryRel));
    else if (IMAGE_RE.test(entry.name)) out.push(entryRel);
  }
  return out;
}

function writeIfChanged(file: string, content: string): void {
  try {
    if (fs.readFileSync(file, "utf8") === content) return;
  } catch {
    // Not there yet.
  }
  fs.writeFileSync(file, content);
}

async function loadSharp() {
  try {
    return (await import("sharp")).default;
  } catch (err) {
    throw new Error(
      `generateStaticData: the image resizer "sharp" could not be loaded (${err instanceof Error ? err.message : String(err)}). Run "npm ci" or "npm install".`,
      { cause: err }
    );
  }
}

// Picks the distinct film photos (src/film/orbitPhotos.ts), makes a resized
// copy of each in public/orbit/ named by a hash of the photo's bytes plus the
// resize settings (so an unchanged photo is skipped and a changed one gets a
// new name), deletes copies nothing refers to any more, and returns the list
// the hero reads. Any photo that can't be read or resized stops the run: an
// original is never used in a copy's place.
async function buildOrbitPhotos(): Promise<OrbitPhoto[]> {
  const files: PhotoFile[] = walkImages(FILM_DIR).map((rel) => {
    try {
      const bytes = fs.readFileSync(path.join(FILM_DIR, ...rel.split("/")));
      return { path: rel, hash: crypto.createHash("sha256").update(bytes).digest("hex") };
    } catch (err) {
      throw new Error(`generateStaticData: could not read photo "${rel}": ${String(err)}`, {
        cause: err,
      });
    }
  });
  const picked = pickOrbitPhotos(files);

  const sharp = await loadSharp();
  fs.mkdirSync(ORBIT_PUBLIC_DIR, { recursive: true });

  const photos: OrbitPhoto[] = [];
  const keep = new Set<string>();
  let made = 0;
  for (const photo of picked) {
    const name =
      crypto
        .createHash("sha256")
        .update(photo.hash)
        .update(JSON.stringify(ORBIT_SETTINGS))
        .digest("hex")
        .slice(0, 20) + ".webp";
    keep.add(name);
    const copy = path.join(ORBIT_PUBLIC_DIR, name);
    try {
      if (!fs.existsSync(copy)) {
        const tmp = `${copy}.tmp`;
        await sharp(path.join(FILM_DIR, ...photo.path.split("/")))
          .rotate()
          .resize({
            width: ORBIT_SETTINGS.edge,
            height: ORBIT_SETTINGS.edge,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: ORBIT_SETTINGS.quality })
          .toFile(tmp);
        fs.renameSync(tmp, copy);
        made++;
      }
      const { width, height } = await sharp(copy).metadata();
      if (!width || !height) throw new Error("the copy has no readable size");
      photos.push({ src: `/orbit/${name}`, ...describePhoto(photo.path), width, height });
    } catch (err) {
      throw new Error(
        `generateStaticData: could not make the orbit copy of "${photo.path}": ${err instanceof Error ? err.message : String(err)}`,
        { cause: err }
      );
    }
  }

  // Only the generator's own names are ever deleted (copies and their
  // temporary files).
  for (const existing of fs.readdirSync(ORBIT_PUBLIC_DIR)) {
    if (COPY_NAME_RE.test(existing) && !keep.has(existing)) {
      fs.rmSync(path.join(ORBIT_PUBLIC_DIR, existing), { force: true });
    }
  }

  console.log(`[orbit] ${photos.length} photos, ${made} new copies`);
  return photos;
}

export async function generateStaticData(): Promise<void> {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const galleries = Object.fromEntries(
    Object.entries(STOCKS).map(([slug, stock]) => [slug, galleryFor(slug, stock)])
  );
  // Keep both published manifests unchanged if an orbit image fails to resize.
  const orbit = await buildOrbitPhotos();
  writeIfChanged(path.join(OUT_DIR, "filmGalleries.json"), JSON.stringify(galleries, null, 2));
  writeIfChanged(path.join(OUT_DIR, "filmOrbitPhotos.json"), JSON.stringify(orbit, null, 2));
}
