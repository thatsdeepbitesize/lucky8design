import type { NextConfig } from "next";

/**
 * Default: Cache Components + Partial Prefetching (Node server / Vercel).
 * `STATIC_EXPORT=1 next build` → fully static `out/` for a VPS/nginx. Next.js
 * does not support Cache Components or the default image loader with
 * `output: "export"`, so those are switched off in that mode.
 */
const staticExport = process.env.STATIC_EXPORT === "1";

const modeConfig: NextConfig = staticExport
  ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
  : { cacheComponents: false, partialPrefetching: false };

const nextConfig: NextConfig = {
  /* config options here */
  ...modeConfig,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
