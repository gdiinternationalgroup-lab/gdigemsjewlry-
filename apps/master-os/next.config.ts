import { assertConnectedReleaseEnv, assertSafePublicEnv } from "../../scripts/check-public-env.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

assertSafePublicEnv(process.env);
assertConnectedReleaseEnv(process.env);

const appDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  output: "standalone",
  distDir: process.env.GDI_E2E_DIST_DIR ?? ".next",
  outputFileTracingRoot: path.join(appDir, "../.."),
  transpilePackages: [
    "@gdi/supabase",
    "@gdi/auth",
    "@gdi/ui",
    "@gdi/feedback-wall",
  ],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
