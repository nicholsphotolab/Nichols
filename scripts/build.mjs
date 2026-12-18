// build.mjs
// Orchestrates the whole production build:
//   1. client build (hashed JS/CSS, public/ copied, out/index.html)
//   2. SSR build of entry-server.tsx into a throwaway Node bundle
//   3. render() every route from routeMeta.ts and write each as its own
//      out/<route>/index.html — the same outcome as Next's
//      generateStaticParams + static export, so film-stock/video-category
//      pages still ship real static HTML for SEO. A route flagged `solidNav`
//      also gets data-nav-scrolled="true" on its <html> tag.
//   4. write out/404.html, out/sitemap.xml, out/robots.txt
// (Before step 1, the Vite plugin in vite.config.ts runs
// scripts/generateStaticData.ts, which also makes the resized orbit photos
// with sharp.)
import { build } from "vite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "out");
const SSR_TMP = path.join(ROOT, ".vite-ssr-tmp");

// Fills the template for one page. Function replacers, so a "$" in the markup
// is never read as a replacement pattern. solidNav adds the nav attribute to
// the <html> start tag (see routeMeta.ts).
function fillTemplate(template, { html, head, solidNav }) {
  let page = template
    .replace("<!--app-head-->", () => head)
    .replace("<!--app-html-->", () => html);
  if (solidNav) {
    const withAttr = page.replace(/<html(\s[^>]*)?>/, (_m, attrs = "") => `<html${attrs} data-nav-scrolled="true">`);
    if (withAttr === page) throw new Error("build: no <html> start tag in the template to mark solidNav on");
    page = withAttr;
  }
  return page;
}

function writePage(template, outDir, routePath, rendered) {
  const page = fillTemplate(template, rendered);
  const outPath =
    routePath === "/"
      ? path.join(outDir, "index.html")
      : path.join(outDir, routePath, "index.html");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, page);
}

async function main() {
  await build({ root: ROOT });

  await build({
    root: ROOT,
    build: {
      ssr: "src/entry-server.tsx",
      outDir: ".vite-ssr-tmp",
      emptyOutDir: true,
    },
  });

  const ssrEntryUrl = pathToFileURL(path.join(SSR_TMP, "entry-server.js")).href;
  const { render, ROUTES, PRERENDER_ROUTES, SITE_URL } = await import(ssrEntryUrl);

  const template = fs.readFileSync(path.join(OUT_DIR, "index.html"), "utf-8");

  for (const route of PRERENDER_ROUTES) {
    writePage(template, OUT_DIR, route, render(route));
  }

  // Any unmatched path renders the catch-all NotFoundPage — mirrors Next
  // static export's automatic 404.html.
  fs.writeFileSync(
    path.join(OUT_DIR, "404.html"),
    fillTemplate(template, render("/__not_found__"))
  );

  const now = new Date().toISOString();
  const urls = ROUTES.map(
    (r) =>
      `  <url>\n    <loc>${SITE_URL}${r === "/" ? "" : r}</loc>\n    <lastmod>${now}</lastmod>\n  </url>`
  ).join("\n");
  fs.writeFileSync(
    path.join(OUT_DIR, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  );
  fs.writeFileSync(
    path.join(OUT_DIR, "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`
  );

  fs.rmSync(SSR_TMP, { recursive: true, force: true });

  console.log(`Prerendered ${PRERENDER_ROUTES.length} routes + 404.html to out/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
