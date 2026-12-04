import type { Metadata } from "next";
import Link from "next/link";
import { EcosystemBanner, GdiLogo } from "@gdi/ui";
import { isSupabaseConfigured } from "@gdi/supabase";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "GDI Academy | International Academy of Gem and Jewellery — Sri Lanka",
  description:
    "Accredited Sri Lankan gemological education — Online, 20-Day Intensive, NVQ Diploma & VIP Mentorship powered by the GDI Digital Ecosystem.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const configured = isSupabaseConfigured();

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
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;900&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-white font-body text-nearblack">
        <EcosystemBanner
          activePlatform="academy"
          supabaseConnected={configured}
          projectName="GDI Gem and Jewelry Academy"
        />
        <Navbar />
        <main className="flex-1">{children}</main>

        {/* Section 4.6: Dark Navy 4-Column Footer */}
        <footer className="border-t border-sapphire-ice/15 bg-navy pt-16 pb-8 font-body">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-12">
            <div className="space-y-4">
              <GdiLogo lightText />
              <p className="text-sm leading-relaxed text-white/50">
                International Academy of Gem and Jewellery — uniting Sri
                Lankan gemological science, NVQ accreditation, and global luxury
                trade.
              </p>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-white">
                Explore Academy
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/50">
                <li>
                  <Link
                    href="/courses"
                    className="transition hover:text-sapphire-ice"
                  >
                    Course Catalog
                  </Link>
                </li>
                <li>
                  <Link
                    href="/academic"
                    className="transition hover:text-sapphire-ice"
                  >
                    Certifications &amp; NVQ
                  </Link>
                </li>
                <li>
                  <Link
                    href="/library"
                    className="transition hover:text-sapphire-ice"
                  >
                    Online Gem Library
                  </Link>
                </li>
                <li>
                  <Link
                    href="/jobs"
                    className="transition hover:text-sapphire-ice"
                  >
                    Global Career Board
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-white">
                GDI Platforms
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/50">
                <li>
                  <Link
                    href="/international-market"
                    className="transition hover:text-sapphire-ice"
                  >
                    International Market
                  </Link>
                </li>
                <li>
                  <Link
                    href="/future"
                    className="transition hover:text-sapphire-ice"
                  >
                    Future of Ceylon Gems
                  </Link>
                </li>
                <li>
                  <Link
                    href="/government"
                    className="transition hover:text-sapphire-ice"
                  >
                    Regulatory &amp; NGJA Desk
                  </Link>
                </li>
                <li>
                  <Link
                    href="/student"
                    className="transition hover:text-sapphire-ice"
                  >
                    Student QR Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-white">
                Colombo &amp; Ratnapura
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/50">
                <li>GDI International Group · Sri Lanka</li>
                <li>admissions@gdigems.lk</li>
                <li>
                  <Link
                    href="/register"
                    className="font-semibold text-sapphire-ice hover:underline"
                  >
                    Apply for Admission →
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/10 px-6 pt-6 text-[13px] text-white/30 sm:flex-row lg:px-12">
            <p>
              © {new Date().getFullYear()} GDI Gems &amp; Jewellery Academy. All
              rights reserved.
            </p>
            <Link
              href="/api/health/supabase"
              className="transition hover:text-sapphire-ice"
            >
              Ecosystem Telemetry
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
