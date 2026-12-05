import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
