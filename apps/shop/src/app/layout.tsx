import type { Metadata } from "next";
import { EcosystemBanner, GdiLogo } from "@gdi/ui";
import { isSupabaseConfigured } from "@gdi/supabase";
import "./globals.css";

export const metadata: Metadata = {
  title: "GDI Online Shop | 360° VR Gems & Fine Jewellery",
  description:
    "Certified Sri Lankan Gems & Jewellery E-Commerce with 360° VR Inspection — Phase 3 of the GDI Ecosystem.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white font-body text-nearblack">
        <EcosystemBanner
          activePlatform="shop"
          supabaseConnected={isSupabaseConfigured()}
          projectName="GDI Gem and Jewelry Academy"
        />
        <header className="border-b border-sapphire/20 bg-gradient-to-b from-white via-[#F3F8FE] to-[#E7F1FC] py-4 shadow-sm">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <GdiLogo lightText={false} />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
