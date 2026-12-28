import { assertConnectedReleaseEnv, assertSafePublicEnv } from "../../scripts/check-public-env.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

assertSafePublicEnv(process.env);
assertConnectedReleaseEnv(process.env);
const appDir = path.dirname(fileURLToPath(import.meta.url));
const config: NextConfig = {
  output: "standalone",
  // Isolate browser-test output from an already running local preview.
  distDir: process.env.GDI_E2E_DIST_DIR ?? ".next",
  outputFileTracingRoot: path.join(appDir, "../.."),
  transpilePackages: ["@gdi/supabase", "@gdi/academy-content", "@gdi/ui"],
};
export default config;
