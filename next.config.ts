import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every screen waits for what's saved in the browser, so there's nothing on the server to check for speed
  experimental: { instantInsights: { validationLevel: "manual-warning" } },
  // The development badge would sit on top of the phone navigation. Errors still show.
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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
