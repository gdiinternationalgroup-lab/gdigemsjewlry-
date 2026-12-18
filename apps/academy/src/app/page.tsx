import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Gem,
  MapPin,
  Radio,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "GDI International | Gem & Jewellery",
  description:
    "Explore GDI International's public platforms for gem and jewellery learning, service information, the online store preview, and market information under review.",
  openGraph: {
    title: "GDI International | Gem & Jewellery",
    description:
      "One home for GDI's Academy, service information, Online Store preview, and market desk.",
    images: ["/images/gem-ruby.webp"],
  },
};

const platforms = [
  {
    href: "/academy",
    number: "01",
    title: "Academy",
    status: "Learning outlines",
    description: "Explore the proposed course guide and public academic information from GDI Academy.",
    Icon: BookOpen,
    className: "home-platform-card--academy",
    linkText: "Visit the Academy",
  },
  {
    href: "/service-hub",
    number: "02",
    title: "Service Hub",
    status: "Informational preview",
    description: "Read about the Service Hub concept. Requests, bookings, quotations and payments are not available.",
    Icon: Sparkles,
    className: "home-platform-card--services",
    linkText: "View service information",
  },
  {
    href: "/shop",
    number: "03",
    title: "Online Store",
    status: "Preview only",
    description: "Visit the store preview. No products, stock, orders or checkout are currently offered.",
    Icon: ShoppingBag,
    className: "home-platform-card--store",
    linkText: "View the store preview",
  },
  {
    href: "/international-market",
    number: "04",
    title: "Live Feed / Market",
    status: "Market information under review",
    description: "Market information is being checked before publication; this is not a live data feed or price service.",
    Icon: Radio,
    className: "home-platform-card--market",
    linkText: "Read the market notice",
  },
];

export default function HomePage() {
  return (
    <div className="gdi-home min-h-screen">
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <section className="home-hero">
          <div className="home-hero__inner">
            <div className="home-hero__copy">
              <p className="home-overline"><span aria-hidden="true" /> GDI International <span className="home-overline__divider">/</span> Gem &amp; Jewellery</p>
              <h1>Explore the world of gems, <em>with a little more clarity.</em></h1>
              <p className="home-hero__lead">
                One place to explore GDI&apos;s public platforms: Academy learning information, the Service Hub and Online Store previews, and market information under review.
              </p>
              <div className="home-hero__actions">
                <Link href="/academy" className="btn-jewel home-button home-button--primary">
                  Explore the Academy <ArrowRight aria-hidden="true" />
                </Link>
                <Link href="/about" className="home-button home-button--blue">
                  About GDI <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
              <div className="home-hero__caption">
                <span className="home-hero__caption-rule" aria-hidden="true" />
                <span>Learning <b>·</b> Services <b>·</b> Retail <b>·</b> Market insight</span>
              </div>
            </div>

            <div className="home-hero__visual">
              <div className="home-hero__image-shell">
                <Image
                  src="/images/gem-ruby.webp"
                  alt="A faceted ruby gemstone displayed on a white surface."
                  fill
                  priority
                  sizes="(max-width: 900px) 100vw, 48vw"
                  className="home-hero__image"
                />
                <div className="home-hero__image-wash" aria-hidden="true" />
                <span className="home-hero__image-index">GDI <span>·</span> 01</span>
                <span className="home-hero__image-label"><Gem aria-hidden="true" /> A world of detail</span>
              </div>
              <div className="home-hero__visual-note">
                <span className="home-hero__visual-note-icon"><Gem aria-hidden="true" /></span>
                <span><strong>Gem &amp; Jewellery</strong><small>Knowledge · Craft · Discovery</small></span>
                <span className="home-hero__visual-note-mark" aria-hidden="true">GDI</span>
              </div>
              <span className="home-hero__visual-orbit" aria-hidden="true" />
            </div>
          </div>
          <div className="home-hero__foot">
            <span>01 <i>/</i> GDI INTERNATIONAL</span>
            <Link href="#platforms">Explore our platforms <ArrowDown aria-hidden="true" /></Link>
          </div>
        </section>

        <section id="platforms" className="home-platforms scroll-mt-24">
          <div className="home-section-heading">
            <div>
              <p className="home-kicker">One GDI · Four ways to explore</p>
              <h2>Find your way in.</h2>
            </div>
            <p>Each area has its own purpose and its current status, clearly stated.</p>
          </div>
          <div className="home-platform-grid">
            {platforms.map(({ href, number, title, status, description, Icon, className, linkText }) => (
              <Link key={href} href={href} className={`home-platform-card ${className}`}>
                <div className="home-platform-card__top">
                  <span className="home-platform-card__icon"><Icon aria-hidden="true" /></span>
                  <span className="home-platform-card__number">{number}</span>
                </div>
                <span className="home-platform-card__status"><span aria-hidden="true" />{status}</span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="home-platform-card__link">{linkText}<ArrowRight aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="home-about-strip">
          <div className="home-about-strip__inner">
            <div className="home-about-strip__copy">
              <p className="home-kicker">A note on what&apos;s published</p>
              <h2>Clear information, without assumptions.</h2>
              <p>GDI&apos;s public pages distinguish available information from previews and details still awaiting confirmation. Explore the current profile and the published postal address.</p>
            </div>
            <Link href="/about" className="home-about-strip__link">About GDI <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </section>

        <section id="contact" className="home-contact scroll-mt-24">
          <div className="home-contact__inner">
            <div className="home-contact__copy">
              <p className="home-kicker home-kicker--light">GDI International</p>
              <h2>A considered starting point for the world of gems.</h2>
              <p>Explore learning information, service and retail previews, and market notices from one place.</p>
            </div>
            <div className="home-contact__actions">
              <Link href="/academy" className="btn-jewel home-button home-button--primary">
                Discover the Academy <ArrowRight aria-hidden="true" />
              </Link>
              <Link href="/about" className="home-contact__about">More about GDI <ArrowUpRight aria-hidden="true" /></Link>
            </div>
            <div className="home-contact__bottom">
              <span><MapPin aria-hidden="true" /> No. 265, Akkaravita, Gampaha, Sri Lanka.</span>
              <p>Postal address supplied for this website; other contact channels await verification.</p>
              <Link href="/international-market">Market information <ArrowUpRight aria-hidden="true" /></Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
