import { accessSync, constants } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const browserCandidates = [
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  process.env.CHROME_BIN,
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/opt/google/chrome/chrome",
  "/tmp/chromium",
].filter((candidate): candidate is string => Boolean(candidate));

const chromiumExecutable = browserCandidates.find((candidate) => {
  try {
    accessSync(candidate, constants.X_OK);
    return true;
  } catch {
    return false;
  }
});

const chromiumArgs = process.env.PLAYWRIGHT_CHROMIUM_ARGS
  ? (JSON.parse(process.env.PLAYWRIGHT_CHROMIUM_ARGS) as string[])
  : undefined;

const browserLaunchConfig = chromiumExecutable
  ? {
      launchOptions: {
        executablePath: chromiumExecutable,
        ...(chromiumArgs ? { args: chromiumArgs } : {}),
      },
    }
  : { channel: "chrome" as const };

const apps = [
  { name: "academy", port: 3100, app: "academy" },
  { name: "master-os", port: 3101, app: "master-os" },
  { name: "shop", port: 3102, app: "shop" },
  { name: "service-hub", port: 3103, app: "service-hub" },
];

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  timeout: 30_000,
  expect: { timeout: 7_500 },
  use: {
    ...devices["Desktop Chrome"],
    ...browserLaunchConfig,
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: apps.map(({ port, app }) => ({
    command: `node ../../node_modules/next/dist/bin/next dev --hostname 0.0.0.0 --port ${port}`,
    cwd: `apps/${app}`,
    url: `http://127.0.0.1:${port}/api/health/live`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      GDI_PUBLIC_SITE_ONLY: "true",
      NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION: "false",
      NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT: "false",
      NEXT_PUBLIC_ENABLE_STUDENT_QR: "false",
      NEXT_PUBLIC_ENABLE_STUDENT_ONLINE_CLASSES: "false",
      NEXT_PUBLIC_ENABLE_LIBRARY_STORAGE: "false",
      NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT: "false",
      NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER: "false",
      GDI_ENABLE_ATTENDANCE_SCANNER: "false",
      GDI_E2E_DIST_DIR: ".next-e2e",
    },
  })),
});
