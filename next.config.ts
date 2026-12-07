import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Playwright's self-contained production server isolated from a local
  // `next dev` process that may already own the default .next lockfile.
  distDir: process.env.PLAYWRIGHT_TEST === "1" ? ".next-playwright" : ".next-build",
};

export default nextConfig;
