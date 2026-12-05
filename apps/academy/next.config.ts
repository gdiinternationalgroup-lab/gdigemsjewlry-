import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname, "../../"),
  outputFileTracingExcludes: {
    "*": [
      "./node_modules/@img/**",
      "./node_modules/sharp/**",
      "../../node_modules/@img/**",
      "../../node_modules/sharp/**",
      "../../node_modules/wrangler/**",
      "../../node_modules/workerd/**",
      "../../node_modules/@cloudflare/workerd-*/**",
    ],
  },
  transpilePackages: [
    "@gdi/supabase",
    "@gdi/auth",
    "@gdi/ui",
    "@gdi/feedback-wall",
  ],
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_APP_NAME:
      process.env.NEXT_PUBLIC_APP_NAME ?? "GDI Gems & Jewellery Academy",
    NEXT_PUBLIC_SUPABASE_URL:
      process.env.NEXT_PUBLIC_SUPABASE_URL ??
      "https://arrfwadhuzzpqveuqyvw.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFycmZ3YWRodXp6cHF2ZXVxeXZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzOTkxMTMsImV4cCI6MjExMTk3NTExM30.gYZWxuzcd9nQ4q99ctYIthekTGygjdT3FVIQoaLYnp0",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      "sb_publishable_FvhIyeb4o2IAyL6-ygiuiQ_UdyNzbLK",
    NEXT_PUBLIC_COMPANION_APK_URL:
      process.env.NEXT_PUBLIC_COMPANION_APK_URL ??
      "https://arrfwadhuzzpqveuqyvw.supabase.co/storage/v1/object/public/library-content/gdi-companion-latest.apk",
  },
};

export default nextConfig;
