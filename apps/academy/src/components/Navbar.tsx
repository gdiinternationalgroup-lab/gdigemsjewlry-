"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, ChevronDown, Menu, X } from "lucide-react";
import { useSavedCourses } from "@/components/SavedCoursesProvider";

const OFFICIAL_NAME = "GDI International Academy of Gem and Jewellery";

const PRIMARY_LINKS = [
  { href: "/", label: "Home" },
  { href: "/academy", label: "Academy" },
  { href: "/service-hub", label: "Service Hub" },
  { href: "/shop", label: "Online Store" },
  { href: "/international-market", label: "Market Updates" },
  { href: "/about", label: "About Us" },
  { href: "/#contact", label: "Contact Us" },
] as const;

const ACADEMY_LINKS = [
  { href: "/academy", label: "Academy overview" },
  { href: "/courses", label: "12 course outlines" },
  { href: "/academic", label: "Academic information" },
  { href: "/jobs", label: "Career information" },
  { href: "/government", label: "Government information" },
  { href: "/library", label: "Library" },
  { href: "/future", label: "Industry outlook" },
] as const;

function isCurrentPath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isAcademySection(pathname: string) {
  return ACADEMY_LINKS.some((item) => isCurrentPath(pathname, item.href));
}

function navLinkClass(active: boolean) {
  return ["site-nav-link", active ? "is-active" : ""].filter(Boolean).join(" ");
}

function AcademyDropdown({
  pathname,
  mobile = false,
  onNavigate,
}: {
  pathname: string;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const active = isAcademySection(pathname);

  function closeDropdown(event: React.MouseEvent<HTMLAnchorElement>) {
    event.currentTarget.closest("details")?.removeAttribute("open");
    onNavigate?.();
  }

  return (
    <details className={`site-nav-dropdown site-academy-dropdown ${mobile ? "site-mobile-nav__academy" : ""}`}>
      <summary
        className={`site-nav-link site-nav-dropdown__summary ${active ? "is-active" : ""}`}
        aria-current={active ? "page" : undefined}
      >
        Academy <ChevronDown className="h-3 w-3" aria-hidden="true" />
      </summary>
      <div className="site-nav-dropdown__menu">
        {ACADEMY_LINKS.map((item) => {
          const current = isCurrentPath(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              onClick={closeDropdown}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </details>
  );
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

  function renderPrimaryLink(item: (typeof PRIMARY_LINKS)[number], mobile = false) {
    if (item.href === "/academy") {
      return (
        <AcademyDropdown
          key={item.href}
          pathname={pathname}
          mobile={mobile}
          onNavigate={mobile ? () => setMobileOpen(false) : undefined}
        />
      );
    }

    const active = isCurrentPath(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={navLinkClass(active)}
        onClick={mobile ? () => setMobileOpen(false) : undefined}
      >
        {item.label}
      </Link>
    );
  }

  return (
    <header className="site-header" onKeyDown={handleHeaderKeyDown}>
      <a className="site-skip-link" href="#main-content">Skip to content</a>
      <div className="site-header__inner">
        <Link href="/" className="site-brand" aria-label={`${OFFICIAL_NAME} home`}>
          <span className="site-brand__crest">
            <Image
              src="/images/gdi-logo.webp"
              alt=""
              width={1254}
              height={1254}
              priority
              className="site-brand__logo"
            />
          </span>
          <span className="site-brand__wordmark">
            <span className="site-brand__eyebrow">GDI</span>
            <span className="site-brand__name">International Academy of Gem and Jewellery</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="site-primary-nav">
          {PRIMARY_LINKS.map((item) => renderPrimaryLink(item))}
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
          {PRIMARY_LINKS.map((item) => renderPrimaryLink(item, true))}
        </div>
        <Link href="/courses?saved=1" className="site-mobile-nav__saved" onClick={() => setMobileOpen(false)}>
          <Bookmark className="h-4 w-4" aria-hidden="true" />
          Saved courses <span>{savedCount}</span>
        </Link>
      </nav>
    </header>
  );
}
