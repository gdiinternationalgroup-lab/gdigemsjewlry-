import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";

export default function PortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F1] font-body text-nearblack">
      <Navbar />
      <div id="main-content" className="flex-1" tabIndex={-1}>{children}</div>
      <SiteFooter />
    </div>
  );
}
