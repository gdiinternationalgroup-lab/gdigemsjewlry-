import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";

const columns = [
  {
    title: "Academy",
    links: [
      { href: "/academy", label: "Academy overview" },
      { href: "/courses", label: "Course catalogue" },
      { href: "/academic", label: "Academic information" },
      { href: "/library", label: "Library" },
    ],
  },
  {
    title: "Discover",
    links: [
      { href: "/about", label: "About GDI" },
      { href: "/international-market", label: "International market" },
      { href: "/jobs", label: "Career information" },
      { href: "/government", label: "Regulatory notice" },
    ],
  },
  {
    title: "Coming soon",
    links: [
      { href: "/service-hub", label: "Service Hub · Coming Soon" },
      { href: "/shop", label: "Online Store · Coming Soon" },
    ],
  },
];

export function SiteFooter() {
  return (
      <footer className="site-footer">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.25fr_2fr_1.1fr] lg:gap-14 lg:px-12 lg:py-16">
        <div>
          <Link href="/" className="site-footer__brand">
            <span className="site-footer__crest">
              <Image src="/images/gdi-crest.webp" alt="" width={520} height={328} className="h-12 w-[76px] object-contain" />
            </span>
            <span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-champagne-light">GDI International</span>
              <span className="mt-1 block font-editorial text-xl text-white">Academy of Gem &amp; Jewellery</span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/65">
            Public information and proposed course outlines from the existing GDI Academy website. Course details remain under academic and owner review.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.18em] text-champagne-light">{column.title}</h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="site-footer__link">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-[0.18em] text-champagne-light">Contact information</h2>
          <address className="mt-4 flex gap-3 not-italic text-sm leading-6 text-white/85">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-champagne-light" aria-hidden="true" />
            <span>No. 265, Akkaravita,<br />Gampaha, Sri Lanka.</span>
          </address>
          <p className="mt-3 text-xs leading-5 text-white/55">
            This is the postal address supplied for this website. Phone, email and other contact channels await verification.
          </p>
          <p className="mt-4 text-xs leading-5 text-white/55">
            This site does not accept applications, enrollment, payments, service requests or personal information.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <p>© {new Date().getFullYear()} GDI International Group. All rights reserved.</p>
          <p>Course outlines are proposed; no accreditation or qualification is claimed.</p>
        </div>
      </div>
    </footer>
  );
}
