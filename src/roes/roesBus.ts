// Thin, idempotent wrapper around SoftWorks' ROES global event bus
// (window.$roes.EventBus). The bundle has no shadow DOM and no custom
// elements; everything goes through that bus, and the bundle can't be
// unloaded. So this module keeps its guards at module level, where React
// StrictMode double-mounts and Vite HMR can't reset them.

const ORIGIN = "https://roeswebtest.com";
const SCRIPT_ID = "roes-bundle";
const CSS_ID = "roes-style";

type Bus = {
  emit: (type: string, payload?: unknown) => void;
  on: (type: string, fn: (payload?: never) => void) => void;
  off?: (type: string, fn: (payload?: never) => void) => void;
};

declare global {
  interface Window {
    $roes?: { EventBus: Bus };
  }
}

export type RoesHandlers = {
  onConfigLoaded: (configId: unknown) => void;
  onAddToCart: (orderItem: unknown) => void;
  onWorkspaceChanged: (payload: unknown) => void;
};

let keySent = false;
let configId: unknown;
let configLoaded = false;
let current: RoesHandlers | null = null;
let bound: Array<[string, (p?: never) => void]> = [];

// Forwarders are bound once per bus; they call whichever handlers are current,
// so a remount swaps `current` without ever stacking a second listener.
function bind(bus: Bus) {
  if (bound.length) return;
  const forward = <K extends keyof RoesHandlers>(type: string, key: K) => {
    const fn = (payload?: unknown) => {
      if (type === "config_loaded") {
        configLoaded = true;
        configId = payload;
      }
      (current?.[key] as ((p: unknown) => void) | undefined)?.(payload);
    };
    bus.on(type, fn);
    bound.push([type, fn]);
  };
  forward("config_loaded", "onConfigLoaded");
  forward("add_to_cart", "onAddToCart");
  forward("workspace_changed", "onWorkspaceChanged");
}

export function loadScript() {
  if (document.getElementById(SCRIPT_ID)) return;
  const s = document.createElement("script");
  s.id = SCRIPT_ID;
  s.type = "module";
  s.src = `${ORIGIN}/roesWebComponents.js`;
  document.body.appendChild(s);
}

// ROES style.css is global (it restyles *, html, body, buttons, inputs), so it
// is only in the document while the test page is mounted.
export function loadCss() {
  if (document.getElementById(CSS_ID)) return;
  const l = document.createElement("link");
  l.id = CSS_ID;
  l.rel = "stylesheet";
  l.href = `${ORIGIN}/style.css`;
  document.head.appendChild(l);
}

export function unloadCss() {
  document.getElementById(CSS_ID)?.remove();
}

export function getBus(): Bus | undefined {
  return window.$roes?.EventBus;
}

/** Poll for the bus (300ms, like SoftWorks' example), then wire up. Returns a cleanup. */
export function connect(apiKey: string, handlers: RoesHandlers): () => void {
  current = handlers;
  let timer: number | undefined;

  const start = () => {
    const bus = getBus();
    if (!bus) {
      timer = window.setTimeout(start, 300);
      return;
    }
    bind(bus);
    if (!keySent) {
      keySent = true;
      bus.emit("apikey", apiKey);
    } else if (configLoaded) {
      // Remount after the config already loaded: it won't fire again.
      handlers.onConfigLoaded(configId);
    }
  };
  start();

  return () => {
    window.clearTimeout(timer);
    current = null;
    const bus = getBus();
    if (bus?.off) {
      bound.forEach(([type, fn]) => bus.off!(type, fn));
      bound = [];
    }
  };
}

/** order items are class instances with parent back-references; JSON.stringify would throw. */
export function safeStringify(value: unknown): string {
  const seen = new WeakSet<object>();
  return JSON.stringify(
    value,
    (_k, v) => {
      if (typeof v === "function") return `[function ${v.name || "anonymous"}]`;
      if (v && typeof v === "object") {
        if (seen.has(v)) return "[circular]";
        seen.add(v);
      }
      return v;
    },
    2,
  );
}
