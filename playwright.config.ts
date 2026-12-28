import { defineConfig, devices } from "@playwright/test";

if (!process.env.ESTM_NEXT_DIST_DIR) {
  process.env.ESTM_NEXT_DIST_DIR = ".next-e2e";
}

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 2,
  use: { baseURL: "http://127.0.0.1:3100", channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "mobile-chromium", use: { ...devices["Pixel 5"] } },
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: [
    {
      command: "node tests/fixtures/public-api-server.mjs",
      url: "http://127.0.0.1:3999/",
      reuseExistingServer: false,
    },
    {
      command: "npm run dev -- --hostname 127.0.0.1 --port 3100",
      url: "http://127.0.0.1:3100",
      reuseExistingServer: false,
      env: { ESTM_BLOG_API_URL: "http://127.0.0.1:3999" },
    },
  ],
});
