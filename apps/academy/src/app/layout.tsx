import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@gdi/ui/brand.css";
import "./globals.css";
import "./academy-premium.css";
import "./gdi-gemstone-design.css";
import "./gdi-public-site.css";
import { SavedCoursesProvider } from "@/components/SavedCoursesProvider";

const officialName = "GDI International Academy of Gem and Jewelry";

export const metadata: Metadata = {
  metadataBase: new URL("https://gdilk.ceyteq.online"),
  title: {
    default: officialName,
    template: `%s | ${officialName}`,
  },
  description:
    "Explore GDI International's public platforms for gem and jewellery learning, service information, the online store preview, and market information under review.",
  openGraph: {
    type: "website",
    siteName: officialName,
    title: officialName,
    description:
      "A clear starting point for GDI's Academy, public information, platform previews, and market notices.",
    images: ["/images/gem-ruby.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen font-body text-nearblack antialiased">
        <SavedCoursesProvider>{children}</SavedCoursesProvider>
      </body>
    </html>
  );
}
