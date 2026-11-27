import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't create an AGENTS.md file in the project when running `next dev`.
  agentRules: false,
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
