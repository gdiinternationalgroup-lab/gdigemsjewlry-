import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "GDI — International Academy of Gem and Jewellery | Sri Lanka",
  description:
    "World-class Gemmology, Precision Gem Cutting, Jewellery CAD & NVQ Level 3–5 Accredited Education in Sri Lanka — GDI International Group.",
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
      <body className="flex min-h-screen flex-col bg-[#F5F7FA] font-body text-nearblack">
        <Navbar />
        <main className="flex-1">{children}</main>

        {/* Clean Uniform Light-Ash Footer with Original GDI Emblem */}
        <footer className="border-t border-ash-mid/80 bg-[#F1F3F7] pt-16 font-body">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 pb-12 sm:grid-cols-2 lg:grid-cols-12 lg:px-12">
            <div className="space-y-4 lg:col-span-4">
              <Link href="/" className="inline-block">
                <img
                  src="/images/gdi-logo.png"
                  alt="GDI — International Academy of Gem and Jewellery"
                  className="h-40 w-auto object-contain drop-shadow-[0_8px_18px_rgba(21,25,34,0.12)]"
                />
              </Link>
              <p className="max-w-sm text-sm leading-relaxed text-steel">
                International gemmological science, precision Ceylon sapphire
                lapidary, 3D jewellery CAD, and NVQ-accredited diploma pathways
                in Sri Lanka.
              </p>
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-nearblack">
                Academy
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-steel">
                <li>
                  <Link
                    href="/courses"
                    className="transition hover:text-sapphire"
                  >
                    Courses
                  </Link>
                </li>
                <li>
                  <Link
                    href="/academic"
                    className="transition hover:text-sapphire"
                  >
                    Academic
                  </Link>
                </li>
                <li>
                  <Link href="/jobs" className="transition hover:text-sapphire">
                    Jobs
                  </Link>
                </li>
                <li>
                  <Link
                    href="/library"
                    className="transition hover:text-sapphire"
                  >
                    Online Library
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-nearblack">
                Industry &amp; Outlook
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-steel">
                <li>
                  <Link
                    href="/international-market"
                    className="transition hover:text-sapphire"
                  >
                    International Market
                  </Link>
                </li>
                <li>
                  <Link
                    href="/government"
                    className="transition hover:text-sapphire"
                  >
                    Government
                  </Link>
                </li>
                <li>
                  <Link
                    href="/future"
                    className="transition hover:text-sapphire"
                  >
                    Future
                  </Link>
                </li>
                <li>
                  <Link
                    href="/student"
                    className="transition hover:text-sapphire"
                  >
                    Student QR Pass
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4 lg:col-span-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-nearblack">
                Admissions Office
              </h3>
              <ul className="space-y-2.5 text-sm text-steel">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cherry" />
                  <span>GDI International Group · Colombo &amp; Ratnapura, Sri Lanka</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-sapphire" />
                  <span>admissions@gdigems.lk</span>
                </li>
              </ul>
              <Link
                href="/register"
                className="btn-gem-red !px-5 !py-3 !text-xs"
              >
                Register Now →
              </Link>
            </div>
          </div>

          <div className="border-t border-ash-mid/70 bg-[#ECEFF4] py-5 text-[13px] text-steel">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 sm:flex-row lg:px-12">
              <p>
                © {new Date().getFullYear()} GDI — International Academy of Gem
                and Jewellery. All rights reserved.
              </p>
              <Link
                href="/api/health/supabase"
                className="font-medium text-sapphire-deep transition hover:text-cherry"
              >
                Cloud Ecosystem Status
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
