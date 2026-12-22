import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3104";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL, trace: "on-first-retry" },
  webServer: {
    command: process.platform === "win32"
      ? "npm.cmd run build && npm.cmd run start -- -p 3104"
      : "npm run build && npm run start -- -p 3104",
    url: baseURL,
    env: { PLAYWRIGHT_TEST: "1" },
    // Always start the configured production server for a release run. Reusing
    // a stale local process caused new UI tests to exercise old code and made
    // port 3104 cleanup appear nondeterministic.
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 5"] } },
  ],
});
