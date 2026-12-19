// Unit tests for the orbit photo picker. Run with `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { ORBIT_RINGS, isBlackAndWhite, pickOrbitPhotos } from "./orbitPhotos.ts";

const file = (path: string, hash = path) => ({ path, hash });

test("of two files with the same hash, the first in path order is kept", () => {
  const out = pickOrbitPhotos([
    file("gallery/bw/120/HP5.webp", "same"),
    file("Ilford HP5 Plus 400_BW_120.webp", "same"),
    file("Portra 400_C-41_35MM.webp", "other"),
  ]);
  assert.deepEqual(out.map((f) => f.path).sort(), [
    "Ilford HP5 Plus 400_BW_120.webp",
    "Portra 400_C-41_35MM.webp",
  ]);
});

test("path order is by code unit, so capitals sort before lower-case folders", () => {
  const out = pickOrbitPhotos([
    file("mobile/a.webp", "same"),
    file("gallery/bw/a.webp", "same"),
    file("FUJIFILM_a.webp", "same"),
  ]);
  assert.deepEqual(out.map((f) => f.path), ["FUJIFILM_a.webp"]);
});

test("a new hash adds one photo", () => {
  const base = [file("a.webp"), file("b.webp")];
  assert.equal(pickOrbitPhotos(base).length, 2);
  assert.equal(pickOrbitPhotos([...base, file("c.webp")]).length, 3);
});

test("files directly in a gallery/<stock>/ folder are product shots and are excluded", () => {
  const out = pickOrbitPhotos([
    file("gallery/portra-400/box.webp"),
    file("gallery/portra-400/35mm/roll.webp"),
    file("gallery/portra-400/Sheet/4x5/sheet.webp"),
  ]);
  assert.deepEqual(out.map((f) => f.path).sort(), [
    "gallery/portra-400/Sheet/4x5/sheet.webp",
    "gallery/portra-400/35mm/roll.webp",
  ].sort());
});

test("non-image files are ignored", () => {
  const out = pickOrbitPhotos([file("mobile/.gitkeep"), file("notes.txt"), file("a.jpg")]);
  assert.deepEqual(out.map((f) => f.path), ["a.jpg"]);
});

test("black-and-white detection: bw folder or BW / B&W file-name token", () => {
  assert.equal(isBlackAndWhite("gallery/bw/35mm/35mm_ilford400.webp"), true);
  assert.equal(isBlackAndWhite("gallery/BW/Sheet/4x5/x.webp"), true);
  assert.equal(isBlackAndWhite("Ilford HP5 Plus 400_BW_120.webp"), true);
  assert.equal(isBlackAndWhite("mobile/35mm_B&W_Ilford.webp"), true);
  assert.equal(isBlackAndWhite("Portra 400_C-41_35MM.webp"), false);
  assert.equal(isBlackAndWhite("gallery/portra/35mm/bwhite.webp"), false);
});

// 25 photos, 5 of them black and white — the real tree today.
function realisticSet() {
  const files = [];
  for (let i = 0; i < 20; i++) files.push(file(`color-${String(i).padStart(2, "0")}.webp`));
  for (let i = 0; i < 5; i++) files.push(file(`gallery/bw/35mm/bw-${i}.webp`));
  return files;
}

// Every pair of photos that sit next to each other on a ring, including each
// ring's last-to-first wrap pair.
function ringNeighbours(count: number): Array<[number, number]> {
  const pairs: Array<[number, number]> = [];
  for (let r = 0; r < ORBIT_RINGS; r++) {
    const members: number[] = [];
    for (let i = r; i < count; i += ORBIT_RINGS) members.push(i);
    for (let k = 0; k < members.length; k++) {
      pairs.push([members[k], members[(k + 1) % members.length]]);
    }
  }
  return pairs;
}

test("no two black-and-white photos are list-adjacent or ring neighbours (incl. ring wrap)", () => {
  const out = pickOrbitPhotos(realisticSet());
  assert.equal(out.length, 25);
  const bw = out.map((f) => isBlackAndWhite(f.path));
  for (let i = 0; i + 1 < bw.length; i++) assert.ok(!(bw[i] && bw[i + 1]), `adjacent at ${i}`);
  for (const [a, b] of ringNeighbours(out.length)) {
    assert.ok(!(bw[a] && bw[b]), `ring neighbours ${a} and ${b} are both B&W`);
  }
});

test("feasible B&W counts stay separated even when equal spacing aligns with a ring", () => {
  for (const [total, count] of [[12, 4], [25, 7], [25, 12], [15, 6]]) {
    const files = Array.from({ length: total }, (_, i) => file(i < count ? `bw/${i}.webp` : `${i}.webp`));
    const out = pickOrbitPhotos(files);
    assert.deepEqual(pickOrbitPhotos([...files].reverse()), out);
    assert.deepEqual(new Set(out), new Set(files));
    const bw = out.map((f) => isBlackAndWhite(f.path));
    for (let i = 1; i < total; i++) assert.ok(!(bw[i - 1] && bw[i]));
    for (const [a, b] of ringNeighbours(total)) assert.ok(!(bw[a] && bw[b]), `${total}: ${a}, ${b}`);
  }
});

test("order is deterministic whatever the input order", () => {
  const set = realisticSet();
  const reversed = [...set].reverse();
  assert.deepEqual(
    pickOrbitPhotos(set).map((f) => f.path),
    pickOrbitPhotos(reversed).map((f) => f.path)
  );
});
