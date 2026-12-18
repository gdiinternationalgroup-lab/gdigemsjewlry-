import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@gdi/ui/brand.css";
import { EcosystemBanner } from "@gdi/ui";
import { GdiOfficialLogo } from "@gdi/ui/public-brand";
import { isSupabaseConfigured } from "@gdi/supabase";
import "./globals.css";

export const metadata: Metadata = {
  title: "Online Store | GDI International Academy of Gem and Jewellery",
  description:
    "Concept preview only. No products are listed for sale, and purchase, payment, shipping, or refund workflows are unavailable.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-pearl-soft font-body text-nearblack">
        <EcosystemBanner
          activePlatform="shop"
          supabaseConfigured={isSupabaseConfigured()}
        />
        <header className="gdi-platform-header">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
            <GdiOfficialLogo lightText={false} />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
