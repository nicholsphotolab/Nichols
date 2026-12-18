# Behavior Contract: DX edge code encoder

Owner: Engineering
Status: active
Last verified: 2026-12-17

**Verification method:** Derived from `src/lib/dxCode.ts` and `src/lib/dxCode.test.ts` (`npm test`, 18/18 passing on 2026-12-17). Drawn by `src/components/DxEdgeCode.tsx`.

## Purpose

`src/lib/dxCode.ts` turns a film stock name and a frame number into the two-track DX edge barcode a real 35mm negative carries: a clock track on top and a 31-bit data track underneath. It is pure data with no React or aliased imports, so `node --test` loads it directly. `DxEdgeCode.tsx` draws it. No live page draws it today; it is kept on the `/library` page's Unused tab (`UnusedTab` in `src/library/LibraryComponents.tsx`).

## Scope

**In scope:** stock-name normalization, the DX number lookup table and stand-ins, the made-up display fallback, the 31-bit data track and the clock track.

**Out of scope:** how the code is drawn (bar widths, the 47.5-bit-width spacing between a frame's code and its half-frame code, labels, colours). Those live in `src/components/DxEdgeCode.tsx` and `DxEdgeCode.module.css` and are not covered by tests.

## Public surface

| Export | Signature | Promise |
| --- | --- | --- |
| `DX_BITS` | `31` | Length of every data track and clock track. |
| `normalizeStock` | `(stock: string) => string` | Lowercases, splits a name run together with its speed (two or more letters then two or more digits), drops `kodak`, `ilford`, `fujifilm`, `fuji` and `plus`, and collapses whitespace. |
| `dxNumberFor` | `(stock?: string \| null) => DxNumber \| null` | The real DX number, or a listed stand-in, or `null`. Never invents a number. |
| `dxNumberForDisplay` | `(stock?: string \| null) => DxNumber` | Always returns a number: the `dxNumberFor` result when there is one, otherwise a made-up one that is stable for a given stock. |
| `encodeDx` | `(dx: DxNumber, frame: number, half: boolean) => number[]` | The 31 data-track bits for one frame. |
| `clockBit` | `(i: number, n = 31) => 0 \| 1` | One bit of the clock track. |

`DxNumber` is `readonly [part1, part2]`, with part 1 in 0–127 and part 2 in 0–15.

## Stock lookup

Lookup order in `dxNumberFor`:

1. Empty, `null` or `undefined` → `null`.
2. Stand-ins, keyed by the full name with only case and spacing normalized (brand kept).
3. The DX table, keyed by `normalizeStock(stock)`.
4. Otherwise `null`.

DX table (from the I3A "DX codes for 135-size film" table):

| Normalized key | DX number |
| --- | --- |
| `portra 400` | 79-13 |
| `portra 160` | 79-11 |
| `portra 800` | 43-7 |
| `gold 200` | 78-2 |
| `gold 100` | 78-1 |
| `tri-x` | 64-5 |
| `hp5`, `hp5 400` | 109-9 |
| `ektachrome 100`, `ektachrome e100` | 52-15 (the table's Ektachrome 100 standing in for today's E100) |

Stand-ins (no table entry of their own; Portra 800's number is borrowed):

| Key | DX number |
| --- | --- |
| `cinestill 800`, `cinestill 800t` | 43-7 |

Stocks missing from the table, such as Ektar 100, UltraMax 400 and ColorPlus, return `null` from `dxNumberFor`.

**Display fallback.** For a stock with no real number, `dxNumberForDisplay` hashes `normalizeStock(stock ?? "")` (FNV-1a, 32-bit) into `[h % 128, (h >>> 7) % 16]`. The result is always in range, is the same for names that normalize the same, and is decoration, not data.

## Data track (`encodeDx`)

Bit layout, left to right, each field MSB first:

| Bits | Width | Field | Value |
| --- | --- | --- | --- |
| 0–5 | 6 | entry | `101010` |
| 6–12 | 7 | class | DX part 1 |
| 13 | 1 | separator | `0` |
| 14–17 | 4 | specifier | DX part 2 |
| 18–23 | 6 | frame | `frame` wrapped into 0–63 (negative frames wrap too) |
| 24 | 1 | half frame | `1` when `half` is true, else `0` |
| 25 | 1 | separator | `0` |
| 26 | 1 | parity | makes the 1s in bit 5, class, specifier and parity even |
| 27–30 | 4 | exit | `0101` |

`encodeDx` throws `RangeError` when part 1 is outside 0–127 or part 2 is outside 0–15.

## Clock track (`clockBit`)

`1` for `i < 5`, for `i >= n - 3`, and for every even `i`; `0` otherwise. For `n = 31` the track reads `1111101010101010101010101010111`.

## Evidence

| Promise | Test in `src/lib/dxCode.test.ts` |
| --- | --- |
| 31 bits and the exact layout (79-15, frame 23 reference code) | "79-15, frame 23 matches the reference code" |
| Parity rule, with hand-counted cases | "parity makes [last entry bit, class, specifier, parity] even" |
| Half-frame bit 24 and frame wrap at 64 | "half-frame flag and frame wrap" |
| Clock track string | "clock track: solid ends, alternating middle" |
| Normalization, table values, `null` for Ektar 100 and `undefined` | "stock lookup normalizes names and never invents codes" |
| Run-together names and the CineStill stand-ins | "stand-ins, including names run together with their speed" |
| Display fallback: real where known, stable, in range, distinct for two unlisted stocks | "display codes: real where known, made-up but stable otherwise" |

## Verification gaps

- No test exercises the `RangeError` on an out-of-range part 1 or part 2.
- Negative frame wrap is in the code but only the `64 + 7` wrap is tested.
- `dxNumberFor("")` and `dxNumberForDisplay(null)` are not tested directly.
- Table entries `portra 160`, `portra 800`, `gold 100` and `tri-x` are only tested through the parity check (`64-5`), not through lookup by name.

## Change triggers

- A stock is added to or removed from the DX table or the stand-ins.
- The bit layout, parity rule or clock pattern changes.
- `normalizeStock` changes which words it drops or how it splits names.
- The display fallback's hash or ranges change, which changes the made-up codes every unlisted stock shows.
