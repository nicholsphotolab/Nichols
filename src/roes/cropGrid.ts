// Rule-of-thirds (3x3) guide over the print while the customer zooms or drags.
// ROES has no crop grid of its own (its only grids are the dotted edge rulers),
// so this draws one. The overlay is a React-owned element beside #roes-web; it
// only reads ROES's DOM (the node frame's bounding box) and never changes it.
const HIDE_MS = 600;

export function startCropGrid(root: HTMLElement, grid: HTMLElement): () => void {
  let node: Element | null = null;
  let raf = 0;
  let hideTimer = 0;
  let down = false;

  const place = () => {
    const frame = node?.isConnected ? node : root.querySelector(".content-items .node-clip");
    node = frame;
    if (!frame) return;
    // The node's own frame rect. The clip group's box also covers the zoomed photo.
    const f = (frame.querySelector(":scope > .node > rect") ?? frame).getBoundingClientRect();
    const r = root.getBoundingClientRect();
    if (!(f.width > 0 && f.height > 0)) return;
    Object.assign(grid.style, {
      left: `${f.left - r.left}px`,
      top: `${f.top - r.top}px`,
      width: `${f.width}px`,
      height: `${f.height}px`,
    });
  };

  const tick = () => {
    place();
    raf = grid.dataset.visible === "" ? requestAnimationFrame(tick) : 0;
  };

  const show = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest(".node-clip") : null;
    if (el) node = el;
    window.clearTimeout(hideTimer);
    if (grid.dataset.visible !== "") {
      grid.dataset.visible = "";
      place();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    }
  };

  const hideSoon = () => {
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      delete grid.dataset.visible;
    }, HIDE_MS);
  };

  const inPreview = (e: Event) => (e.target as Element | null)?.closest?.(".content-items");

  const onDown = (e: PointerEvent) => {
    if (!inPreview(e)) return;
    down = true;
    show(e.target);
  };
  const onUp = () => {
    if (!down) return;
    down = false;
    hideSoon();
  };
  const onWheel = (e: Event) => {
    if (!inPreview(e)) return;
    show(e.target);
    hideSoon();
  };

  // Capture phase: ROES may stop these events before they bubble to us.
  root.addEventListener("pointerdown", onDown, true);
  root.addEventListener("wheel", onWheel, { passive: true, capture: true });
  // ROES's zoom slider (also reachable by keyboard) fires input events.
  root.addEventListener("input", onWheel, true);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  return () => {
    root.removeEventListener("pointerdown", onDown, true);
    root.removeEventListener("wheel", onWheel, true);
    root.removeEventListener("input", onWheel, true);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    window.clearTimeout(hideTimer);
    cancelAnimationFrame(raf);
  };
}
