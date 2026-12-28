import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  // Next's dev server treats 127.0.0.1 as a cross-origin dev resource unless
  // separately allowlisted, which can prevent client hydration. Use its
  // default localhost origin without widening the server's origin policy.
  // Service workers bypass Playwright routing; block them in this synthetic
  // navigation suite so diagnostics cannot capture external service traffic.
  // Offline/PWA service-worker behavior requires separate coverage.
  use: {
    baseURL: "http://localhost:3002", trace: "retain-on-failure", screenshot: "only-on-failure", serviceWorkers: "block",
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE, args: process.env.PLAYWRIGHT_CHROMIUM_ARGS ? JSON.parse(process.env.PLAYWRIGHT_CHROMIUM_ARGS) : [] } }
      : process.env.CI ? { channel: "chrome" } : {}),
  },
  projects: [
    { name: "desktop-chromium", testMatch: "public-preview.spec.ts", use: { ...devices["Desktop Chrome"] } },
    { name: "tablet-portrait", testMatch: "public-preview.spec.ts", use: { viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: "tablet-landscape", testMatch: "public-preview.spec.ts", use: { viewport: { width: 1024, height: 768 }, hasTouch: true } },
    { name: "android-layout", testMatch: "public-preview.spec.ts", use: { ...devices["Pixel 7"], browserName: "chromium" } },
    // Layout emulation is not a replacement for iPhone Safari/device testing.
    { name: "iphone-layout", testMatch: "public-preview.spec.ts", use: { ...devices["iPhone 13"], browserName: "chromium" } },
    // Dedicated real-worker test; unlike the navigation suite, this exercises
    // installation and offline cache behavior rather than mocking the worker.
    { name: "pwa-cache", testMatch: "service-worker.spec.ts", use: { ...devices["Desktop Chrome"], serviceWorkers: "allow" } },
  ],
  webServer: {
    command: "npm run dev --workspace=@gdi/student-app",
    cwd: "../..",
    url: "http://localhost:3002",
    reuseExistingServer: false,
    timeout: 120_000,
    env: { GDI_E2E_DIST_DIR: ".next-e2e", NEXT_PUBLIC_STUDENT_STAGING_ENABLED: "false", NEXT_PUBLIC_STUDENT_SIGNUP_ENABLED: "false", GDI_PREMIUM_ENTITLEMENT_ENABLED: "false", NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "" },
  },
});
