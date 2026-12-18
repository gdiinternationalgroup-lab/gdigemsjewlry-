import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@gdi/ui/brand.css";
import "./globals.css";
import "./academy-premium.css";
import "./gdi-gemstone-design.css";
import { SavedCoursesProvider } from "@/components/SavedCoursesProvider";

const officialName = "GDI International Academy of Gem and Jewellery";

export const metadata: Metadata = {
  metadataBase: new URL("https://gdilk.ceyteq.online"),
  title: {
    default: officialName,
    template: `%s | ${officialName}`,
  },
  description:
    "Explore GDI Academy public information and twelve proposed gem and jewellery course outlines, prepared for private academic review.",
  openGraph: {
    type: "website",
    siteName: officialName,
    title: officialName,
    description:
      "Explore proposed gemmology and jewellery learning outlines from the GDI course guide.",
    images: ["/images/hero-sapphire-arrangement.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-pearl-soft font-body text-nearblack antialiased">
        <SavedCoursesProvider>{children}</SavedCoursesProvider>
      </body>
    </html>
  );
}
