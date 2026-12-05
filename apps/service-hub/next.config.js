/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  transpilePackages: [
    "@gdi/supabase",
    "@gdi/auth",
    "@gdi/ui",
    "@gdi/feedback-wall",
  ],
};

module.exports = nextConfig;
