import Link from "next/link";
import { MapPin } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { AdmissionsLink } from "@/components/AdmissionsLink";

export default function PortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] font-body text-nearblack">
      <Navbar />
      <main className="flex-1">{children}</main>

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
              Explore public information about GDI Academy. Course, staff,
              campus, and qualification details are clearly marked while under review.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-nearblack">
              Platforms
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-steel">
              <li>
                <Link href="/" className="transition hover:text-sapphire">
                  Main Entrance
                </Link>
              </li>
              <li>
                <Link
                  href="/academy"
                  className="transition hover:text-sapphire"
                >
                  GDI Academy
                </Link>
              </li>
              <li>
                <Link
                  href="/service-hub"
                  className="transition hover:text-sapphire"
                >
                  Service Hub · Coming Soon
                </Link>
              </li>
              <li>
                <Link href="/shop" className="transition hover:text-sapphire">
                  Online Store · Coming Soon
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-nearblack">
              Academy &amp; Industry
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-steel">
              <li>
                <Link
                  href="/courses"
                  className="transition hover:text-sapphire"
                >
                  Course information
                </Link>
              </li>
              <li>
                <Link
                  href="/academic"
                  className="transition hover:text-sapphire"
                >
                  Academic information
                </Link>
              </li>
              <li>
                <Link
                  href="/library"
                  className="transition hover:text-sapphire"
                >
                  Library information
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="transition hover:text-sapphire">
                  Career information
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-sapphire">
                  About GDI
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4 lg:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-nearblack">
              Contact information
            </h3>
            <ul className="space-y-2.5 text-sm text-steel">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cherry" />
                <span>
                  No. 265, Akkaravita, Gampaha, Sri Lanka.
                </span>
              </li>
              <li className="text-xs leading-5">
                Other contact channels have not been verified for publication.
              </li>
            </ul>
            <AdmissionsLink className="btn-gem-red !px-5 !py-3 !text-xs">
              Admissions information
            </AdmissionsLink>
          </div>
        </div>

        <div className="border-t border-ash-mid/70 bg-[#ECEFF4] py-5 text-[13px] text-steel">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 sm:flex-row lg:px-12">
            <p>
              © {new Date().getFullYear()} GDI International Group. All rights
              reserved.
            </p>
            <Link
              href="/"
              className="font-medium text-sapphire-deep transition hover:text-cherry"
            >
              ← Return to Main Entrance
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
