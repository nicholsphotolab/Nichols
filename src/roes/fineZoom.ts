// Finer photo zoom. ROES changes scale by wheelDelta/1000 per wheel event (0.12
// for one mouse notch, on a 1 to 3 range) and by 0.05 per press of its zoom
// buttons. Both are replaced here with much smaller steps, applied through
// ROES's own #scale-range slider (set the value, fire "input"), which it already
// listens to. ROES's handlers for those two events are stopped, so this must be
// registered after the edit guard and the crop grid, which also read them.
// Wheel zoom now centres on the photo instead of the pointer, as the slider does.
const WHEEL_STEP = 0.0002; // scale change per pixel of wheel travel (a notch is ~0.02)
const MAX_WHEEL = 0.03; // largest change from a single wheel event
const BUTTON_STEP = 0.01;

export function startFineZoom(root: HTMLElement, isEditing: () => boolean): () => void {
  // ROES's slider snaps to 0.01, which would round away slow trackpad movement,
  // so the step is refined to 0.001 and small changes accumulate here until they
  // show. `acc` follows the slider again whenever something else moved it.
  let acc = 1;
  let last = NaN;
  const bump = (delta: number) => {
    const slider = root.querySelector<HTMLInputElement>("#scale-range");
    if (!slider) return;
    slider.step = "0.001";
    const min = parseFloat(slider.min) || 1;
    const max = parseFloat(slider.max) || 3;
    const now = parseFloat(slider.value);
    if (!(Math.abs(now - last) < 0.0005)) acc = now;
    acc = Math.min(max, Math.max(min, acc + delta));
    slider.value = acc.toFixed(3);
    last = parseFloat(slider.value);
    if (last !== now) slider.dispatchEvent(new Event("input", { bubbles: true }));
  };

  const onWheel = (e: WheelEvent) => {
    if (!isEditing() || !(e.target as Element | null)?.closest?.(".content-items")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
    const d = Math.max(-MAX_WHEEL, Math.min(MAX_WHEEL, -px * WHEEL_STEP));
    if (d) bump(d);
  };

  // ROES's button names are the wrong way round: "scale-out" zooms in.
  const onClick = (e: MouseEvent) => {
    const btn = (e.target as Element | null)?.closest?.("#image-scale-in-btn, #image-scale-out-btn");
    if (!btn || !isEditing()) return;
    e.stopImmediatePropagation();
    bump(btn.id === "image-scale-out-btn" ? BUTTON_STEP : -BUTTON_STEP);
  };

  root.addEventListener("wheel", onWheel, { capture: true, passive: false });
  root.addEventListener("click", onClick, true);
  return () => {
    root.removeEventListener("wheel", onWheel, true);
    root.removeEventListener("click", onClick, true);
  };
}
