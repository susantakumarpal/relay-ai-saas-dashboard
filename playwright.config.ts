import { defineConfig } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { rmSync } from "node:fs";
if (!process.env.TEST_DESK_PASS)
  process.env.TEST_DESK_PASS = randomBytes(22).toString("hex");
if (!process.env.TEST_WORKER_INDEX) rmSync(".data/test.json", { force: true });
process.env.TEST_VIEWER_PASS ||= randomBytes(22).toString("hex");
const baseURL = "http://127.0.0.1:3196";
export default defineConfig({
  testDir: "tests/browser",
  workers: 1,
  timeout: 30000,
  use: {
    baseURL,
    launchOptions: process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : {},
  },
  webServer: {
    command: "npm start -- -H 127.0.0.1 -p 3196",
    url: baseURL + "/login",
    env: {
      VIEWER_PASSWORD: process.env.TEST_VIEWER_PASS,
      DESK_PASSWORD: process.env.TEST_DESK_PASS,
      SESSION_SECRET: randomBytes(32).toString("hex"),
      DESK_STORAGE: "local",
      DESK_TEST: "1",
      PUBLIC_DEMO: "1",
      GEMINI_API_KEY: "",
    },
  },
});
