import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Gem,
  Images,
  Info,
  MapPin,
  Radio,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import {
  HOME_PROMOTIONS,
  PARTNERSHIP_PROMOTION,
  type PromotionIcon,
} from "@/lib/public-content";

const officialName = "GDI International Academy of Gem and Jewelry";

export const metadata: Metadata = {
  title: `${officialName} | Gems & Jewelry`,
  description:
    "Explore GDI Academy learning information, Service Hub concepts, Online Store previews, approved public updates and portfolio categories.",
  openGraph: {
    title: officialName,
    description:
      "A public starting point for GDI Academy, Service Hub information, Online Store previews, Live updates and the portfolio gallery.",
    images: ["/images/gem-ruby.webp"],
  },
};

const promotionIcons: Record<PromotionIcon, LucideIcon> = {
  academy: BookOpen,
  services: Sparkles,
  store: ShoppingBag,
  live: Radio,
  portfolio: Images,
  about: Info,
};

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
                One place to explore GDI&apos;s public platforms: Academy learning information, the Service Hub and Online Store previews, and approved updates when available.
              </p>
              <div className="home-hero__actions">
                <Link href="/academy" className="btn-jewel home-button home-button--primary">
                  Explore the Academy <ArrowRight aria-hidden="true" />
                </Link>
                <Link href="/about" className="home-button home-button--blue">
                  About GDI <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
              <div className="home-hero__actions" aria-label="Membership and mobile app">
                <Link href="/premium" className="btn-jewel home-button home-button--primary">Join GDI Premium <ArrowRight aria-hidden="true" /></Link>
                <Link href="/mobile-app" className="home-button home-button--blue">Download GDI Mobile App <ArrowUpRight aria-hidden="true" /></Link>
              </div>
              <p className="mt-3 text-xs text-steel">Premium and app availability are subject to release and configuration.</p>
              <div className="home-hero__caption">
                <span className="home-hero__caption-rule" aria-hidden="true" />
                <span>Learning <b>·</b> Services <b>·</b> Retail <b>·</b> Public information</span>
              </div>
            </div>

            <div className="home-hero__visual">
              <div className="home-hero__image-shell">
                <Image
                  src="/images/gem-ruby.webp"
                  alt="Illustrative faceted red gemstone; identity, treatment and origin are not verified."
                  fill
                  priority
                  sizes="(max-width: 900px) 100vw, 48vw"
                  className="home-hero__image"
                />
                <div className="home-hero__image-wash" aria-hidden="true" />
                <span className="home-hero__image-index">GDI <span>·</span> 01</span>
                <span className="home-hero__image-label"><Gem aria-hidden="true" /> Illustrative gem imagery</span>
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
              <p className="home-kicker">One GDI · connected public areas</p>
              <h2>Find your way in.</h2>
            </div>
            <p>Start with the Academy, then explore the public information and previews across the GDI ecosystem.</p>
          </div>
          <div className="home-platform-grid">
            {HOME_PROMOTIONS.map(({ href, title, status, description, icon, className, linkText }, index) => {
              const Icon = promotionIcons[icon];
              return (
                <Link key={href} href={href} className={`home-platform-card ${className}`}>
                  <div className="home-platform-card__top">
                    <span className="home-platform-card__icon"><Icon aria-hidden="true" /></span>
                    <span className="home-platform-card__number">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <span className="home-platform-card__status"><span aria-hidden="true" />{status}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <span className="home-platform-card__link">{linkText}<ArrowRight aria-hidden="true" /></span>
                </Link>
              );
            })}
          </div>
          <Link href={PARTNERSHIP_PROMOTION.href} className="home-partnership-banner">
            <span className="home-partnership-banner__icon"><Sparkles aria-hidden="true" /></span>
            <span className="home-partnership-banner__copy">
              <strong>{PARTNERSHIP_PROMOTION.title}</strong>
              <span>{PARTNERSHIP_PROMOTION.summary}</span>
            </span>
            <span className="home-partnership-banner__link">{PARTNERSHIP_PROMOTION.linkText}<ArrowUpRight aria-hidden="true" /></span>
          </Link>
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
              <p className="home-kicker home-kicker--light">GDI International Academy</p>
              <h2>A considered starting point for the world of gems.</h2>
              <p>Explore learning information, Service Hub concepts, retail previews and public notices from one place.</p>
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
              <Link href="/live">Public updates <Radio aria-hidden="true" /></Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
