import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const appDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["*.e2b.app", "127.0.0.1"],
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
