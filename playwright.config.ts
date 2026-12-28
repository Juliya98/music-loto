import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testDir: "tests",
  use: {
    baseURL: "http://127.0.0.1:3000",
    launchOptions: {
      executablePath: process.env.GITHUB_ACTIONS
        ? "/usr/bin/google-chrome"
        : existsSync("/usr/bin/chromium")
          ? "/usr/bin/chromium"
          : undefined,
    },
  },
  webServer: {
    command: "npm start",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: true,
  },
});
