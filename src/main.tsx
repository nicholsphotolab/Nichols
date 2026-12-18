import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

// hydrateRoot, not createRoot: every route ships as prerendered static HTML
// (see scripts/build.mjs) — the client attaches to that markup rather than
// rendering fresh, so a direct hit on /film/c-41 shows content immediately
// and hydrates in place, same as the old Next static export.
//
// The dev server doesn't prerender: #root holds only the <!--app-html-->
// placeholder there, and hydrating that throws a hydration mismatch on every
// page. With no element to attach to, render fresh instead.
const basename = import.meta.env.BASE_URL.replace(/\/$/, "");
const root = document.getElementById("root")!;
const app = (
  <BrowserRouter basename={basename}>
    <App />
  </BrowserRouter>
);

if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
