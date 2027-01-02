import { defineConfig } from "@playwright/test";

// Each copy of the project can use its own port: PORT=3211 npm test
const port = Number(process.env.PORT ?? 3210);

// The tests and the browser agree on what day it is
process.env.TZ = "America/New_York";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [["list"]],
  outputDir: "test-results",
  use: { baseURL: `http://localhost:${port}`, channel: "chrome", timezoneId: "America/New_York", locale: "en-US", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } },
  ],
  webServer: { command: `npm run dev -- -p ${port}`, url: `http://localhost:${port}/welcome`, reuseExistingServer: true, timeout: 120_000 },
});
