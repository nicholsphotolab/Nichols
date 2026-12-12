# Performance Budget

Owner: Engineering
Status: active
Last verified: 2026-12-11

Mobile first, image heavy. Images are served as-is, so resize and compress before adding to `public/`, except the film orbit hero, which uses build-time resized copies (long edge at most 800px, WebP) made by `scripts/generateStaticData.ts` into `public/orbit/`: 25 photos, about 1.7MB, against about 19MB for the originals. `TODO.md` lists oversized images (recorded against the earlier layout; re-measure). No numeric budget has been set.
