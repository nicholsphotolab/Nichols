// FilmOrbitHero.tsx
// The film page hero: the FILM wordmark, its description and a "View Pricing"
// button on paper-white, with every distinct film photo the lab has circling
// them on three concentric rings (approved prototype:
// docs/prototypes/film-orbit/index.html). Replaces the old full-bleed
// slideshow.
//
// The photos are decorative (aria-hidden, empty alt). Frames are positioned
// from script, so they only exist after mount — the prerendered HTML carries
// the heading, description and pricing link and no frames. All
// browser-only calls (matchMedia, ResizeObserver, canvas, document.fonts,
// requestAnimationFrame) live inside effects.
//
// Layout: each ring has its own radius, frame size
// (desktop units or pixels at a 390px phone width), speed
// (degrees per second, negative = counter-clockwise) and starting phase.
// Photos are dealt round-robin across rings and spaced evenly on each.
// Phone frames scale with the stage width. Desktop sizing is independent.
//
// The description's font size is computed so its widest line spans exactly
// from the painted edge of the F to the painted edge of the M (canvas text
// metrics), re-fitted when the font loads and when the window resizes; until
// then CSS supplies a close fallback size.

import { useEffect, useMemo, useRef, useState } from "react";
import { withBasePath } from "@/lib/basePath";
import { PHONE_QUERY } from "@/lib/media";
import { ORBIT_RINGS, type OrbitPhoto } from "./orbitPhotos";
import styles from "./FilmOrbitHero.module.css";

// Desktop circles share the copy center. Phone ellipses use stage fractions.
const RINGS = [
  { gap: 0, rx: 0.52, ry: 0.3, size: 10, baseline: 133, speed: 5, phase: 0 },
  { gap: 180, rx: 0.66, ry: 0.4, size: 12.5, baseline: 168, speed: -3.5, phase: 20 },
  { gap: 220, rx: 0.82, ry: 0.49, size: 15, baseline: 203, speed: 2.5, phase: 45 },
];

const DESCRIPTION = [
  "We carefully develop your film the way it",
  "deserves, so every frame comes back as",
  "rich as the moment you shot it.",
];

type Frame = { photo: OrbitPhoto; ring: number; angle0: number };

// Deal photos round-robin across the rings, then space each ring's frames
// evenly around it.
function dealFrames(photos: OrbitPhoto[]): Frame[] {
  const counts = Array.from({ length: ORBIT_RINGS }, (_, r) =>
    photos.filter((_p, i) => i % ORBIT_RINGS === r).length
  );
  const placed = new Array<number>(ORBIT_RINGS).fill(0);
  return photos.map((photo, i) => {
    const ring = i % ORBIT_RINGS;
    const k = placed[ring]++;
    return { photo, ring, angle0: RINGS[ring].phase + (360 / counts[ring]) * k };
  });
}

export default function FilmOrbitHero({ photos }: { photos: OrbitPhoto[] }) {
  // False in the prerendered HTML and on the first client render, so both
  // match; frames mount once the browser is there to position them.
  const [mounted, setMounted] = useState(false);
  const [running, setRunning] = useState(false);

  const frames = useMemo(() => dealFrames(photos), [photos]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameEls = useRef<Array<HTMLDivElement | null>>([]);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const descRef = useRef<HTMLParagraphElement | null>(null);
  // Seconds of orbit time elapsed; survives pausing, resizing and re-renders.
  const timeRef = useRef(0);
  // Repaints every frame at the current time; set by the layout effect.
  const drawRef = useRef<() => void>(() => {});

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setRunning(!mq.matches);
    onChange();
    setMounted(true);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Size and position the frames for the current stage.
  useEffect(() => {
    const stage = stageRef.current;
    const copy = titleRef.current?.parentElement;
    if (!mounted || !stage || !copy) return;
    const content = Array.from(copy.children);

    const phoneMq = window.matchMedia(PHONE_QUERY);
    let cx = 0;
    let cy = 0;
    const paths = RINGS.map(() => ({ rx: 0, ry: 0 }));
    const geom = frames.map(() => ({ w: 0, h: 0 }));

    const draw = () => {
      const t = timeRef.current;
      frames.forEach((f, i) => {
        const el = frameEls.current[i];
        if (!el) return;
        const r = RINGS[f.ring];
        const a = ((f.angle0 + r.speed * t) * Math.PI) / 180;
        const x = cx + Math.cos(a) * paths[f.ring].rx - geom[i].w / 2;
        const y = cy + Math.sin(a) * paths[f.ring].ry - geom[i].h / 2;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
    };
    drawRef.current = draw;

    const layout = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      cx = W / 2;
      cy = H / 2;
      let clearance = 0;
      if (!phoneMq.matches) {
        // Exclude the wrapper's horizontal padding from the protected circle.
        const origin = stage.getBoundingClientRect();
        const boxes = content.map((el) => el.getBoundingClientRect());
        const left = Math.min(...boxes.map((b) => b.left));
        const right = Math.max(...boxes.map((b) => b.right));
        const top = Math.min(...boxes.map((b) => b.top));
        const bottom = Math.max(...boxes.map((b) => b.bottom));
        cx = (left + right) / 2 - origin.left;
        cy = (top + bottom) / 2 - origin.top;
        clearance = Math.hypot(right - left, bottom - top) / 2 + 40;
      }
      const halfDiagonals = RINGS.map(() => 0);
      const u = Math.min(W, H * 1.4) / 100;
      const phone = phoneMq.matches;
      frames.forEach((f, i) => {
        const el = frameEls.current[i];
        if (!el) return;
        const { baseline, size } = RINGS[f.ring];
        const long = phone
          ? 0.9 * baseline * (W / 390)
          : 1.25 * Math.max(size * u, baseline);
        const ar = f.photo.width / f.photo.height;
        const w = ar >= 1 ? long : long * ar;
        const h = ar >= 1 ? long / ar : long;
        geom[i] = { w, h };
        halfDiagonals[f.ring] = Math.max(halfDiagonals[f.ring], Math.hypot(w, h) / 2);
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
        el.dataset.ready = "true";
      });
      let radius = 0;
      RINGS.forEach((ring, i) => {
        radius = Math.max(radius + ring.gap, clearance + halfDiagonals[i]);
        paths[i] = phone
          ? { rx: ring.rx * W, ry: ring.ry * H }
          : { rx: radius, ry: radius };
      });
      draw();
    };

    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(stage);
    content.forEach((el) => observer.observe(el));
    phoneMq.addEventListener("change", layout);
    return () => {
      observer.disconnect();
      phoneMq.removeEventListener("change", layout);
      drawRef.current = () => {};
    };
  }, [mounted, frames]);

  // The animation loop: runs only while playing, the tab is visible and the
  // hero is mounted — no frame is scheduled otherwise.
  useEffect(() => {
    if (!mounted || !running) return;
    let raf = 0;
    let last = 0;

    const tick = (now: number) => {
      // Clamped so a slow frame doesn't make the rings jump.
      if (last) timeRef.current += Math.min((now - last) / 1000, 0.1);
      last = now;
      drawRef.current();
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else if (!raf) start();
    };

    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      stop();
    };
  }, [mounted, running]);

  // Fit the description to FILM's painted edges (the F and the M).
  useEffect(() => {
    const title = titleRef.current;
    const desc = descRef.current;
    const copy = title?.parentElement;
    if (!title || !desc || !copy) return;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return;
    let cancelled = false;

    const fit = () => {
      const cs = getComputedStyle(title);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = ctx.measureText("FILM");
      const ls = parseFloat(cs.letterSpacing) || 0;
      // The gaps between FILM's text box and its painted letters: the F's left
      // bearing, and the M's right bearing plus the trailing letter-spacing.
      const l = Math.max(0, -m.actualBoundingBoxLeft);
      const r = Math.max(0, m.width - m.actualBoundingBoxRight) + ls;
      copy.style.setProperty("--ink-l", `${l.toFixed(2)}px`);
      copy.style.setProperty("--ink-r", `${r.toFixed(2)}px`);

      // Size the description so its widest line spans the ink exactly.
      const ds = getComputedStyle(desc);
      ctx.font = `${ds.fontWeight} 100px ${ds.fontFamily}`;
      const ink = title.getBoundingClientRect().width - l - r;
      let widest = 0;
      for (const line of DESCRIPTION) {
        // Width at 100px, less the -0.01em tracking on every character.
        widest = Math.max(widest, ctx.measureText(line).width - 0.01 * 100 * line.length);
      }
      if (widest > 0 && ink > 0) {
        copy.style.setProperty("--desc-size", `${((ink / widest) * 100).toFixed(2)}px`);
      }
    };

    fit();
    void document.fonts.ready.then(() => {
      if (!cancelled) fit();
    });
    window.addEventListener("resize", fit);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", fit);
    };
  }, []);

  return (
    <section className={styles.hero} aria-labelledby="film-title">
      {/* Decorative: the photos carry nothing the heading doesn't. */}
      <div ref={stageRef} className={styles.orbit} aria-hidden="true">
        {mounted &&
          frames.map((f, i) => (
            <div
              key={f.photo.src}
              ref={(el) => {
                frameEls.current[i] = el;
              }}
              className={styles.frame}
            >
              <img
                src={withBasePath(f.photo.src)}
                width={f.photo.width}
                height={f.photo.height}
                alt=""
                draggable={false}
              />
            </div>
          ))}
      </div>

      <div className={styles.copy}>
        <h1 ref={titleRef} id="film-title" className={styles.title}>
          Film
        </h1>
        <p ref={descRef} className={styles.description}>
          {DESCRIPTION.map((line, i) => (
            <span key={line}>
              {i > 0 && " "}
              <span className={styles.ln}>{line}</span>
            </span>
          ))}
        </p>
        <a className={styles.cta} href="#film-services">
          View Pricing
        </a>
      </div>
    </section>
  );
}
