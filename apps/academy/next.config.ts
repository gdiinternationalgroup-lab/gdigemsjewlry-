import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const appDir = path.dirname(fileURLToPath(import.meta.url));
const defaultDistDir = process.env.NODE_ENV === "development" ? ".next-dev" : ".next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["*.e2b.app", "127.0.0.1"],
  // Keep dev, E2E, and production outputs isolated; E2E/preview runners override explicitly.
  distDir: process.env.GDI_E2E_DIST_DIR ?? defaultDistDir,
  outputFileTracingRoot: path.join(appDir, "../.."),
  transpilePackages: [
    "@gdi/supabase",
    "@gdi/academy-content",
    "@gdi/auth",
    "@gdi/ui",
    "@gdi/feedback-wall",
  ],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
