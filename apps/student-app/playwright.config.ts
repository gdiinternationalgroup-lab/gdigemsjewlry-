import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  use: { baseURL: "http://127.0.0.1:3002", trace: "retain-on-failure", ...(process.env.CI ? { channel: "chrome" } : {}) },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "tablet-portrait", use: { viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: "tablet-landscape", use: { viewport: { width: 1024, height: 768 }, hasTouch: true } },
    { name: "android-layout", use: { ...devices["Pixel 7"], browserName: "chromium" } },
    // Layout emulation is not a replacement for iPhone Safari/device testing.
    { name: "iphone-layout", use: { ...devices["iPhone 13"], browserName: "chromium" } },
  ],
  webServer: {
    command: "npm run dev --workspace=@gdi/student-app",
    cwd: "../..",
    url: "http://127.0.0.1:3002",
    reuseExistingServer: false,
    timeout: 120_000,
    env: { NEXT_PUBLIC_STUDENT_STAGING_ENABLED: "false", NEXT_PUBLIC_STUDENT_SIGNUP_ENABLED: "false", NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "" },
  },
});
