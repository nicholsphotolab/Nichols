// photoCredits.ts
// Who took the film photos, as Instagram handles. Each photo set has its own
// default photographer; a stock listed in CREDITS_BY_STOCK credits someone
// else, wherever that stock's photo appears. Nothing on the page shows these
// today (the orbit hero has no photo credits) — they are kept for a later
// credits feature. Erasable TypeScript only: `node --test` loads this file
// directly.

export const DEFAULT_CREDIT = { desktop: "keatonhacking.design", mobile: "_madshutters_" };

export const CREDITS_BY_STOCK: Record<string, string> = {
  "ilford hp5 plus 400": "_haycreates",
};

export function creditFor(stock: string, fallback: string) {
  const handle = CREDITS_BY_STOCK[stock.toLowerCase()] ?? fallback;
  return { handle: `@${handle}`, href: `https://www.instagram.com/${handle}/` };
}
