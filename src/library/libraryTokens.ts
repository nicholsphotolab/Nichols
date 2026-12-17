// libraryTokens.ts
// What the component library's Foundations section shows. Every value here is
// a token name from globals.css — the page reads the live value from the
// stylesheet at render time (via var()), so editing a token there updates the
// library with no change here. Only the descriptions live in this file.

export type ColorToken = { token: string; hex: string; name: string; use: string; dark?: boolean };

export const COLORS: ColorToken[] = [
  { token: "--paper-white", hex: "#F9F8F4", name: "Paper white", use: "Page background, text on photos and dark fills" },
  { token: "--black", hex: "#010101", name: "Black", use: "Body text, dark fills", dark: true },
  { token: "--darkroom-red", hex: "#FF0100", name: "Darkroom red", use: "Primary accent: buttons, selected states, focus ring", dark: true },
  { token: "--darkroom-red-light", hex: "#FC7D7A", name: "Darkroom red light", use: "Hover preview of a red selection (cart swatches)" },
  { token: "--bw-200", hex: "#D6D3CC", name: "BW 200", use: "Borders and dividers" },
  { token: "--bw-400", hex: "#A09991", name: "BW 400", use: "Secondary text, section labels" },
  { token: "--bw-600", hex: "#666666", name: "BW 600", use: "Body copy, captions", dark: true },
];

// The sizes the CSS modules actually use, most-used first, with where each
// one shows up. Weights on the site are only 400 and 700.
export type TypeStyle = { name: string; size: string; weight: 400 | 700; tracking: string; upper?: boolean; sample: string; use: string };

export const TYPE_SCALE: TypeStyle[] = [
  { name: "Heading 24", size: "24px", weight: 700, tracking: "0.02em", upper: true, sample: "Kodak Portra 400", use: "Product names, configurator headings" },
  { name: "Body 20", size: "20px", weight: 400, tracking: "0.01em", sample: "Developed and scanned in-house in Salt Lake City.", use: "Hero descriptions, lead copy" },
  { name: "Label 16", size: "16px", weight: 400, tracking: "0.02em", upper: true, sample: "Film · Video · Passport · FAQ", use: "Nav links, buttons, section labels (the most used size)" },
  { name: "Body 16", size: "16px", weight: 400, tracking: "0.01em", sample: "Answers to the questions we hear most, from film processing and prints to passport photos.", use: "Paragraphs, FAQ answers" },
  { name: "Small 14", size: "14px", weight: 400, tracking: "0.02em", upper: true, sample: "35mm · 120 · Disposable", use: "Option chips, meta rows" },
  { name: "Caption 12", size: "12px", weight: 400, tracking: "0.08em", upper: true, sample: "Photo — Nichols archive", use: "Credits, fine print, DX edge codes" },
];

export const EASINGS = [
  { token: "--ease-out", curve: "cubic-bezier(0.23, 1, 0.32, 1)", use: "UI interactions: hovers, arrows, drawers opening", ms: 400 },
  { token: "--ease-soft", curve: "cubic-bezier(0.4, 0, 0.2, 1)", use: "Gentle fades and subtle transitions", ms: 400 },
  { token: "--ease-carousel", curve: "cubic-bezier(0.65, 0, 0.35, 1)", use: "Hero slideshows and carousel slides", ms: 700 },
];

export const SPACING = [
  { token: "--page-pad", value: "60px · 16px under 700px", use: "Left and right page gutter" },
  { token: "--grid-gap", value: "24px", use: "Gap between the 12 grid columns" },
  { token: "--nav-clearance", value: "80.5px", use: "Top padding under the fixed nav; heroes pull up by the same amount" },
  { token: "--hero-type-size", value: "clamp(40px, …, 640px)", use: "Every page's hero wordmark, sized so FILM fills 6 columns" },
];

export const COMPONENT_SECTIONS = [
  { id: "pieces", label: "Small pieces" },
  { id: "sections", label: "Sections" },
];
