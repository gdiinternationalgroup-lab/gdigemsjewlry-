import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";

export default function PortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="academy-site-shell flex min-h-screen flex-col font-body text-nearblack">
      <Navbar />
      <div id="main-content" className="flex-1" tabIndex={-1}>{children}</div>
      <SiteFooter />
    </div>
  );
}
