import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { generateStaticData } from "./scripts/generateStaticData";

// Mirrors next.config.js's basePath logic: the GitHub Actions Pages build
// serves the site from a /<repo>/ subpath (nicholsphotolab.github.io/Nichols/),
// so asset/route URLs need that prefix. The Network Solutions deploy serves
// from the domain root and must NOT get a base, so this only kicks in inside
// GitHub Actions.
const isGithubActions = process.env.GITHUB_ACTIONS === "true";
const repo = process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "";
const base = isGithubActions && repo ? `/${repo}/` : "/";

// Regenerates the film orbit-hero list, the gallery JSON (src/data/generated/)
// and the resized orbit photos (public/orbit/) from the image files under
// public/FILM/ — see generateStaticData.ts. Runs once at dev-server start and
// at the top of every build; in dev it also watches public/FILM/ and reloads
// the page when photos are added/removed, matching the old per-request fs
// scan closely enough to add a photo and see it without restarting.
//
// The generator is async, and Vite calls buildStart and configureServer both
// at dev start (and the build runs twice: client, then SSR), so every call
// goes through one single-flight queue: only one run is active, and requests
// that arrive during a run cause exactly one more run after it.
let running: Promise<void> | null = null;
let runAgain = false;

function generate(): Promise<void> {
  if (running) {
    runAgain = true;
    return running;
  }
  running = (async () => {
    try {
      do {
        runAgain = false;
        await generateStaticData();
      } while (runAgain);
    } finally {
      running = null;
    }
  })();
  return running;
}

function staticDataPlugin(): Plugin {
  return {
    name: "nichols-static-data",
    async buildStart() {
      await generate();
    },
    async configureServer(server) {
      // A failure here stops the dev server from starting, with the
      // generator's message naming the photo or the cause.
      await generate();
      // The trailing separator keeps a sibling like public/FILM-old out.
      const watchDir = path.resolve(__dirname, "public/FILM");
      server.watcher.add(watchDir);
      server.watcher.on("all", (_event, file) => {
        if (!file.startsWith(watchDir + path.sep)) return;
        // After start-up a bad photo is logged and the last good output kept;
        // the server stays up.
        generate().then(
          () => server.ws.send({ type: "full-reload" }),
          (err) => server.config.logger.error(String(err instanceof Error ? err.message : err))
        );
      });
    },
  };
}

export default defineConfig({
  base,
  plugins: [react(), staticDataPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  // Dev only: the ROES bundle sends its API calls and font requests to the
  // current origin when the hostname is localhost. Forward them to the test
  // host. Fonts are matched by name so /fonts/ABCAreal* in public/ is untouched.
  server: {
    proxy: {
      "/api/v2": { target: "https://roeswebtest.com", changeOrigin: true },
      "^/fonts/(fa-solid|lato)-.*": { target: "https://roeswebtest.com", changeOrigin: true },
    },
  },
  build: {
    outDir: "out",
  },
});
