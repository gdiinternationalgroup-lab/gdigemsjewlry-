"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, ChevronDown, Menu, X } from "lucide-react";
import { useSavedCourses } from "@/components/SavedCoursesProvider";

const PRIMARY_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/academy", label: "Academy" },
  { href: "/courses", label: "Courses" },
  { href: "/academic", label: "Academic Info" },
  { href: "/library", label: "Library" },
  { href: "/international-market", label: "International Market" },
  { href: "/#contact", label: "Contact Us" },
] as const;

const COMING_SOON_LINKS = [
  { href: "/service-hub", label: "Service Hub · Coming Soon" },
  { href: "/shop", label: "Online Store · Coming Soon" },
] as const;

function isCurrentPath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function navLinkClass(active: boolean, prominent = false) {
  return [
    "site-nav-link",
    active ? "is-active" : "",
    prominent ? "site-nav-link--courses" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function Navbar() {
  const pathname = usePathname();
  const { savedCount } = useSavedCourses();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  function handleHeaderKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && mobileOpen) {
      setMobileOpen(false);
      mobileTrigger.current?.focus();
    }
  }

  function closeDropdown(event: React.MouseEvent<HTMLAnchorElement>) {
    event.currentTarget.closest("details")?.removeAttribute("open");
  }

  return (
    <header className="site-header" onKeyDown={handleHeaderKeyDown}>
      <a className="site-skip-link" href="#main-content">Skip to content</a>
      <div className="site-header__inner">
        <Link href="/" className="site-brand" aria-label="GDI Academy home">
          <span className="site-brand__crest">
            <Image
              src="/images/gdi-crest.webp"
              alt=""
              width={520}
              height={328}
              priority
              className="h-11 w-[68px] object-contain"
            />
          </span>
          <span className="site-brand__wordmark">
            <span className="site-brand__eyebrow">GDI International</span>
            <span className="site-brand__name">Academy of Gem &amp; Jewellery</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="site-primary-nav">
          {PRIMARY_LINKS.map((item) => {
            const active = isCurrentPath(pathname, item.href);
            const isCourses = item.href === "/courses";
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={navLinkClass(active, isCourses)}
              >
                {item.label}
              </Link>
            );
          })}
          <details className="site-nav-dropdown">
            <summary className="site-nav-link site-nav-dropdown__summary">
              More <ChevronDown className="h-3 w-3" aria-hidden="true" />
            </summary>
            <div className="site-nav-dropdown__menu">
              {COMING_SOON_LINKS.map((item) => (
                <Link key={item.href} href={item.href} onClick={closeDropdown}>
                  {item.label}
                </Link>
              ))}
            </div>
          </details>
        </nav>

        <div className="site-header__actions">
          <Link
            href="/courses?saved=1"
            className="site-saved-link"
            aria-label={`Saved courses, ${savedCount} saved`}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span className="hidden 2xl:inline">Saved</span>
            <span className="site-saved-link__count" aria-live="polite">{savedCount}</span>
          </Link>
          <button
            ref={mobileTrigger}
            type="button"
            className="site-mobile-trigger"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((current) => !current)}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        className={`site-mobile-nav ${mobileOpen ? "is-open" : ""}`}
        hidden={!mobileOpen}
      >
        <div className="site-mobile-nav__links">
          {PRIMARY_LINKS.map((item) => {
            const active = isCurrentPath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={navLinkClass(active, item.href === "/courses")}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
          <details className="site-nav-dropdown site-mobile-nav__more">
            <summary className="site-nav-link site-nav-dropdown__summary">
              More <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </summary>
            <div className="site-nav-dropdown__menu">
              {COMING_SOON_LINKS.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}>
                  {item.label}
                </Link>
              ))}
            </div>
          </details>
        </div>
        <Link href="/courses?saved=1" className="site-mobile-nav__saved" onClick={() => setMobileOpen(false)}>
          <Bookmark className="h-4 w-4" aria-hidden="true" />
          Saved courses <span>{savedCount}</span>
        </Link>
      </nav>
    </header>
  );
}
