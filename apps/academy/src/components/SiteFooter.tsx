import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

const OFFICIAL_NAME = "GDI International Academy of Gem and Jewelry";

const columns = [
  {
    title: "Academy",
    links: [
      { href: "/academy", label: "Overview" },
      { href: "/courses", label: "Courses" },
      { href: "/jobs", label: "Job opportunities" },
      { href: "/higher-education", label: "Higher education" },
      { href: "/government", label: "Government opportunities" },
      { href: "/library", label: "Learning library" },
      { href: "/register", label: "Registration" },
    ],
  },
  {
    title: "Service Hub",
    links: [
      { href: "/service-hub", label: "Overview" },
      { href: "/service-hub/international-partnership", label: "International partnership" },
      { href: "/service-hub/global-events", label: "Global events" },
      { href: "/service-hub/global-tours", label: "Global tours" },
    ],
  },
  {
    title: "GDI public areas",
    links: [
      { href: "/shop", label: "Online Store" },
      { href: "/shop/gem-jewelry", label: "Gem & Jewelry Shop" },
      { href: "/shop/machines-equipment-materials", label: "Machines, Equipment & Materials" },
      { href: "/live", label: "Live updates" },
      { href: "/portfolio", label: "Portfolio" },
      { href: "/about", label: "About GDI" },
      { href: "/#contact", label: "Contact information" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__main">
        <div className="site-footer__identity">
          <Link href="/" className="site-footer__brand" aria-label={`${OFFICIAL_NAME} home`}>
            <Image
              src="/images/gdi-logo.webp"
              alt={OFFICIAL_NAME}
              width={1254}
              height={1254}
              className="site-footer__logo"
            />
          </Link>
          <p className="site-footer__summary">GDI public information and platform previews for the world of gems and jewellery.</p>
        </div>

        {columns.map((column) => (
          <div key={column.title} className="site-footer__column">
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="site-footer__link">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="site-footer__contact">
          <h2>Contact information</h2>
          <address>
            <MapPin aria-hidden="true" />
            <span>No. 265, Akkaravita,<br />Gampaha, Sri Lanka.</span>
          </address>
          <p>Postal address supplied for this website. Phone, email and other contact channels await verification.</p>
        </div>
      </div>

      <div className="site-footer__bottom">
        <p>© {new Date().getFullYear()} {OFFICIAL_NAME}.</p>
        <p>Service, retail, registration and market workflows are not available through this public site.</p>
        <Link href="/about">About GDI <ArrowUpRight aria-hidden="true" /></Link>
      </div>
    </footer>
  );
}
