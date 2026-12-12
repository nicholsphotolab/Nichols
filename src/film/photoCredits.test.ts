// Unit tests for the photo credits. Run with `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { CREDITS_BY_STOCK, DEFAULT_CREDIT, creditFor } from "./photoCredits.ts";

test("a stock with its own photographer credits them, whatever the case", () => {
  const credit = creditFor("Ilford HP5 Plus 400", DEFAULT_CREDIT.desktop);
  assert.equal(credit.handle, "@_haycreates");
  assert.equal(credit.href, "https://www.instagram.com/_haycreates/");
});

test("an unlisted stock gets the fallback handle", () => {
  const credit = creditFor("Portra 400", DEFAULT_CREDIT.mobile);
  assert.equal(credit.handle, "@_madshutters_");
  assert.equal(credit.href, "https://www.instagram.com/_madshutters_/");
});

test("the default photographers and the per-stock table keep their values", () => {
  assert.deepEqual(DEFAULT_CREDIT, { desktop: "keatonhacking.design", mobile: "_madshutters_" });
  assert.deepEqual(CREDITS_BY_STOCK, { "ilford hp5 plus 400": "_haycreates" });
});
