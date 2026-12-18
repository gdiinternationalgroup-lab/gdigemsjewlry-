import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter";
import "./globals.css";
import "./academy-premium.css";
import { SavedCoursesProvider } from "@/components/SavedCoursesProvider";

export const metadata: Metadata = {
  metadataBase: new URL("https://gdilk.ceyteq.online"),
  title: {
    default: "GDI International Academy of Gem & Jewellery",
    template: "%s | GDI Academy",
  },
  description:
    "Explore GDI Academy public information and twelve proposed gem and jewellery course outlines, prepared for private academic review.",
  openGraph: {
    type: "website",
    siteName: "GDI International Academy of Gem & Jewellery",
    title: "GDI International Academy of Gem & Jewellery",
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
      <body className="min-h-screen bg-[#F5F7FA] font-body text-nearblack antialiased">
        <SavedCoursesProvider>{children}</SavedCoursesProvider>
      </body>
    </html>
  );
}
