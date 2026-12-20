import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@gdi/ui/brand.css";
import "./style.css";

export const metadata: Metadata = {
  title: "GDI Mobile App | International Academy of Gem and Jewellery",
  description: "GDI Mobile App for GDI International Academy of Gem and Jewellery.",
  appleWebApp: { capable: true, title: "GDI Mobile App", statusBarStyle: "default" },
  icons: { apple: "/images/icon-192.png", icon: "/images/icon-192.png" },
};
export const viewport: Viewport = { themeColor: "#102c4c", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
