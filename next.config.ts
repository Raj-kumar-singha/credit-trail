import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use an isolated build directory for Playwright tests.
  // Normal builds use .next for Vercel compatibility.
  distDir:
    process.env.PLAYWRIGHT_TEST === "1"
      ? ".next-playwright"
      : ".next",
};

export default nextConfig;