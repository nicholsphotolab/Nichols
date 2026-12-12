// Square-style add-on cards for the ROES Mounting, Spray and Texture option groups.
//
// ROES is a Vue app and owns its DOM, so nothing it renders is moved or removed.
// This module only (a) tags groups with data-addon, (b) adds a few attributes,
// (c) wraps label text in spans (the original text node is moved into a hidden
// span, so Vue still holds a valid reference to it) and (d) injects one question
// + "No" card per group as a sibling of Vue's own children. Every pass is
// idempotent and re-runs after Vue re-renders, via a MutationObserver.
import { getBus } from "./roesBus";

type Kind = "mounting" | "spray" | "texture";

const GROUPS: Record<string, { kind: Kind; question: string; hint: string; no: string }> = {
  Mounting: {
    kind: "mounting",
    question: "Want it mounted?",
    hint: "Mounted prints stay flat and are ready to hang.",
    no: "No, print only",
  },
  Spray: {
    kind: "spray",
    question: "Add a protective spray?",
    hint: "Protects the surface from fingerprints and UV.",
    no: "No spray",
  },
  Texture: {
    kind: "texture",
    question: "Add a surface texture?",
    hint: "Gives your print a painted or fabric feel.",
    no: "No texture",
  },
};

const UNAVAILABLE = "Not available at this size";

function parseSize(s: string | undefined | null): [number, number] | null {
  const m = s?.match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/i);
  if (!m) return null;
  return [parseFloat(m[1]), parseFloat(m[2])].sort((a, b) => b - a) as [number, number];
}

/** "Mountboard - 30x40 max size" -> { name: "Mountboard", sub: "Up to 30x40" } */
function splitLabel(raw: string, kind: Kind, sublabel: string): { name: string; sub: string } {
  let name = raw.trim();
  let sub = "";
  const lim = name.match(/\s+-\s+(?:up to\s+)?(\d+(?:\.\d+)?x\d+(?:\.\d+)?)(?:\s+max size)?\s*$/i);
  if (lim) {
    sub = `Up to ${lim[1]}`;
    name = name.slice(0, lim.index).trim();
  }
  if (name.endsWith("*")) {
    name = name.slice(0, -1).trim();
    sub = sub || sublabel.replace(/^\*\s*/, "").trim();
  }
  if (kind === "spray") name = name.replace(/\s+Spray$/i, "");
  if (kind === "texture") name = name.replace(/\s+Texture$/i, "");
  name = name.replace(/(\d+\/\d+)\s+inch\b/i, '$1"');
  if (sub) sub = sub.charAt(0).toUpperCase() + sub.slice(1);
  return { name, sub };
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function labelOf(group: Element): string {
  return group.querySelector(".option-group-label")?.textContent?.trim() ?? "";
}

function tagGroup(group: HTMLDetailsElement, name: string, printSize: [number, number] | null) {
  const cfg = GROUPS[name];
  group.dataset.addon = cfg.kind;
  group.open = true; // always open; the summary is hidden by CSS
  const qid = `roes-addon-q-${cfg.kind}`;
  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-labelledby", qid);

  // Injected intro (question + No card): a sibling of Vue's summary and
  // .details-content, re-inserted if a re-render ever drops it.
  let intro = group.querySelector<HTMLElement>(":scope > [data-addon-intro]");
  if (!intro) {
    intro = el("div", "addon-intro");
    intro.dataset.addonIntro = "";
    const head = el("div", "addon-head");
    const q = el("div", "addon-question", cfg.question);
    q.id = qid;
    head.append(q, el("div", "addon-hint", cfg.hint));
    const no = el("button", "addon-no");
    no.type = "button";
    no.setAttribute("role", "radio");
    no.dataset.addonNo = "";
    no.append(el("span", "addon-name", cfg.no));
    intro.append(head, no);
    const summary = group.querySelector(":scope > summary");
    group.insertBefore(intro, summary ? summary.nextSibling : group.firstChild);
  }

  const inputs = [...group.querySelectorAll<HTMLInputElement>(".option-wrapper input[type=radio]")];
  const anyChecked = inputs.some((i) => i.checked);
  intro.querySelector("[data-addon-no]")!.setAttribute("aria-checked", String(!anyChecked));

  for (const wrapper of group.querySelectorAll<HTMLElement>(".option-wrapper")) {
    const label = wrapper.querySelector<HTMLElement>(".radiobox-label");
    const input = wrapper.querySelector<HTMLInputElement>("input[type=radio]");
    if (!label || !input) continue;
    wrapper.dataset.addonCard = "";

    // Original text lives on in a hidden span (same text node), the visible
    // name and sub-line are derived from it. If Vue replaces the text, the
    // spans are gone and this rebuilds them from the new text.
    let src = label.querySelector<HTMLElement>(":scope > .addon-src");
    if (!src) {
      const raw = label.textContent ?? "";
      src = el("span", "addon-src");
      while (label.firstChild) src.appendChild(label.firstChild);
      label.append(src, el("span", "addon-name"), el("span", "addon-sub"));
      void raw;
    }
    const sublabel = wrapper.querySelector(".option-sublabel")?.textContent ?? "";
    const { name: n, sub } = splitLabel(src.textContent ?? "", cfg.kind, sublabel);
    const nameEl = label.querySelector<HTMLElement>(":scope > .addon-name")!;
    const subEl = label.querySelector<HTMLElement>(":scope > .addon-sub")!;
    if (nameEl.textContent !== n) nameEl.textContent = n;

    // Unavailable: ROES disables some options itself (Masonite at some sizes);
    // it does not enforce the texture or mounting size limits, so apply them here.
    const limit = parseSize(sub);
    const tooBig = !!(printSize && limit && (printSize[0] > limit[0] || printSize[1] > limit[1]));
    const unavailable = input.disabled || tooBig;
    wrapper.toggleAttribute("data-unavailable", unavailable);
    const shown = unavailable && !input.checked ? UNAVAILABLE : sub;
    if (subEl.textContent !== shown) subEl.textContent = shown;
    subEl.hidden = !shown;
    // Keep unavailable cards out of the tab order; never touch Vue's own props.
    if (unavailable && !input.checked) input.setAttribute("tabindex", "-1");
    else input.removeAttribute("tabindex");
    if (tooBig && !input.checked) input.setAttribute("aria-disabled", "true");
    else input.removeAttribute("aria-disabled");
  }
}

export function startAddons(root: HTMLElement): () => void {
  const readSize = () => parseSize(root.dataset.printSize);

  const run = () => {
    observer.disconnect();
    try {
      const size = readSize();
      for (const g of root.querySelectorAll<HTMLDetailsElement>("details.option-group")) {
        const name = labelOf(g);
        if (GROUPS[name]) tagGroup(g, name, size);
      }
    } finally {
      observe();
    }
  };

  let raf = 0;
  const schedule = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(run);
  };

  const observer = new MutationObserver(schedule);
  const observe = () =>
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["data-print-size", "disabled"],
    });

  // The No card clears whichever radio is checked, the same way ROES does when a
  // checked radio is clicked again. State is read back from the inputs, never
  // assumed.
  const onClick = (e: Event) => {
    const no = (e.target as Element).closest?.("[data-addon-no]");
    if (no) {
      const group = no.closest("details.option-group");
      const checked = group?.querySelector<HTMLInputElement>(".option-wrapper input[type=radio]:checked");
      checked?.click();
    }
    // Radios change after the click handlers have run.
    setTimeout(schedule, 0);
  };
  root.addEventListener("click", onClick);
  root.addEventListener("change", schedule);

  const bus = getBus();
  bus?.on("options_updated", schedule);
  bus?.on("order_changed", schedule);

  run();
  return () => {
    observer.disconnect();
    cancelAnimationFrame(raf);
    root.removeEventListener("click", onClick);
    root.removeEventListener("change", schedule);
    bus?.off?.("options_updated", schedule);
    bus?.off?.("order_changed", schedule);
  };
}
