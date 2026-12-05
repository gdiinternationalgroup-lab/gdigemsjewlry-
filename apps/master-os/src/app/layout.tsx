import type { Metadata } from "next";
import { EcosystemBanner } from "@gdi/ui";
import { isSupabaseConfigured } from "@gdi/supabase";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "GDI Master OS | Unified Control System",
  description:
    "Internal administrative and role-based operating system for GDI Academy, Service Hub, and Online Shop.",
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
      <body className="flex min-h-screen flex-col bg-ash-light font-body text-nearblack">
        <EcosystemBanner
          activePlatform="master-os"
          supabaseConnected={isSupabaseConfigured()}
          projectName="GDI Gem and Jewelry Academy"
        />
        <div className="flex flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
