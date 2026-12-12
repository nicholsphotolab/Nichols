// Gate for moving or zooming the photo inside the print. Until the customer turns
// Edit on, pointer, touch, click and wheel events that start inside the preview
// are stopped before ROES's own handlers see them, so the photo can't be dragged
// or zoomed and touch scrolling passes through to the page. Dragging a gallery
// image onto the print starts outside the preview, so it is unaffected. Must be
// started before other capture listeners on `root`, since it uses
// stopImmediatePropagation.
const EVENTS = ["pointerdown", "mousedown", "touchstart", "click", "dblclick", "wheel"] as const;

export function startEditGuard(root: HTMLElement, isEditing: () => boolean): () => void {
  const onEvent = (e: Event) => {
    if (isEditing()) return;
    if ((e.target as Element | null)?.closest?.(".content-items")) e.stopImmediatePropagation();
  };
  EVENTS.forEach((t) => root.addEventListener(t, onEvent, { capture: true, passive: true }));
  return () => EVENTS.forEach((t) => root.removeEventListener(t, onEvent, true));
}
