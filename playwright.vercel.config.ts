import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./tests",
  testMatch: "vercel-demo.spec.ts",
  timeout: 45_000,
  use: {
    ...devices["iPhone 13"],
    browserName:"chromium",
    baseURL,
    launchOptions:{executablePath:process.env.PLAYWRIGHT_CHROMIUM ?? "/usr/bin/chromium"},
  },
  webServer: {
    command:"npm run start -- --hostname 127.0.0.1 --port 3100",
    env:{G27_BROWSER_DEMO:"1"},
    url:baseURL,
  },
});
