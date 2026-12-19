// orbitPhotos.ts
// Chooses and orders the photos for the film page's orbit hero. Pure — no
// file access — so the rules can be tested with a fixture; the build-time
// generator (scripts/generateStaticData.ts) reads and hashes the files under
// public/FILM/ and calls this. Erasable TypeScript and explicit .ts imports
// only: `node --test` loads this file directly.

// A photo as the generator sees it: its POSIX path relative to public/FILM/
// and a hash of its bytes.
export type PhotoFile = { path: string; hash: string };

// One orbit photo as the hero reads it (src/data/generated/filmOrbitPhotos.json,
// written by scripts/generateStaticData.ts): the resized copy's root-relative
// URL and pixel size, and what the photo was shot on, read from its file name.
export type OrbitPhoto = {
  src: string;
  stock: string;
  process: string;
  format: string;
  width: number;
  height: number;
};

export const ORBIT_RINGS = 3;

const IMAGE_RE = /\.(jpe?g|png|webp)$/i;

// Files that sit directly in public/FILM/gallery/<stock>/ are product shots,
// not film shots.
const PRODUCT_SHOT_RE = /^gallery\/[^/]+\/[^/]+$/;

// Black and white: a `bw` folder anywhere in the path, or a BW / B&W token in
// the file name ("Ilford HP5 Plus 400_BW_120.webp").
export function isBlackAndWhite(photoPath: string): boolean {
  const parts = photoPath.split("/");
  const file = parts[parts.length - 1];
  if (parts.slice(0, -1).some((p) => p.toLowerCase() === "bw")) return true;
  return file
    .replace(IMAGE_RE, "")
    .split("_")
    .some((token) => /^b&?w$/i.test(token.trim()));
}

// Every distinct photo, in an order that spreads black-and-white photos out.
//  - Only image files; product shots are dropped.
//  - Of byte-identical files, the one first in code-unit order of its path is
//    kept.
//  - Rings take every third photo (index % ORBIT_RINGS), so B&W photos are
//    spaced evenly through the list: no two are adjacent or three apart, and
//    the first and last photo of a ring are not both B&W, while the counts
//    allow.
export function pickOrbitPhotos(files: PhotoFile[]): PhotoFile[] {
  const sorted = files
    .filter((f) => IMAGE_RE.test(f.path) && !PRODUCT_SHOT_RE.test(f.path))
    .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));

  const seen = new Set<string>();
  const distinct: PhotoFile[] = [];
  for (const file of sorted) {
    if (seen.has(file.hash)) continue;
    seen.add(file.hash);
    distinct.push(file);
  }

  const bw = distinct.filter((f) => isBlackAndWhite(f.path));
  const color = distinct.filter((f) => !isBlackAndWhite(f.path));
  const total = distinct.length;

  // B&W photos go at evenly spaced slots (centred in their share of the
  // list); colour photos fill the rest in path order.
  let bwSlots = new Set(bw.map((_, k) => Math.floor(((k + 0.5) * total) / bw.length)));
  const wraps = (i: number) => i >= ORBIT_RINGS && i + ORBIT_RINGS >= total;
  if ([...bwSlots].some((i) => bwSlots.has(i - 1) || bwSlots.has(i - ORBIT_RINGS)
      || (wraps(i) && bwSlots.has(i % ORBIT_RINGS)))) {
    // Every second slot alternates on each three-stride ring too. Drop the
    // closing slot of an odd ring if its first slot was selected. This fills
    // each ring to its non-neighbour capacity without list adjacency.
    const safe: number[] = [];
    for (let i = 0; i < total; i += 2) {
      if (wraps(i) && (i % ORBIT_RINGS) % 2 === 0) continue;
      safe.push(i);
    }
    if (safe.length >= bw.length) {
      bwSlots = new Set(bw.map((_, k) => safe[Math.floor(((k + 0.5) * safe.length) / bw.length)]));
    }
  }
  const out: PhotoFile[] = [];
  let b = 0;
  let c = 0;
  for (let i = 0; i < total; i++) {
    out.push(bwSlots.has(i) ? bw[b++] : color[c++]);
  }
  return out;
}
