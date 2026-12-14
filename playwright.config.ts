import { defineConfig, devices } from "@playwright/test";

const chromium = process.env.PLAYWRIGHT_CHROMIUM ?? "/usr/bin/chromium";
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";

export default defineConfig({
  testDir:"./tests/browser", timeout:45000, workers:2,
  use:{baseURL,launchOptions:{executablePath:chromium}},
  projects:[
    {name:"desktop",use:{...devices["Desktop Chrome"]}},
    {name:"mobile",use:{...devices["iPhone 13"],defaultBrowserType:"chromium",browserName:"chromium"}},
    ...(process.env.PLAYWRIGHT_WEBKIT==="1"?[{name:"webkit",use:{...devices["iPhone 13"],browserName:"webkit" as const,launchOptions:{}}}]:[]),
  ],
  webServer:{command:"npm run build && npm run start -- --hostname 0.0.0.0 --port 3000",url:baseURL,reuseExistingServer:true},
});
