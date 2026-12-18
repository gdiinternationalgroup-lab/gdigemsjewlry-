"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  ChevronDown,
  Gem,
  GraduationCap,
  Menu,
  X,
} from "lucide-react";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/academy", label: "Academy" },
  { href: "/service-hub", label: "Service Hub" },
  { href: "/shop", label: "Online Store" },
  { href: "/about", label: "About" },
  { href: "/international-market", label: "Live Feed / Market" },
];

const academyLinks = [
  { href: "/courses", label: "Courses", detail: "Explore the course guide", icon: BookOpen },
  { href: "/academic", label: "Academic programmes", detail: "Study areas and outlines", icon: GraduationCap },
  { href: "/jobs", label: "Jobs & careers", detail: "Career information", icon: BriefcaseBusiness },
  { href: "/government", label: "Government opportunities", detail: "Public opportunity notices", icon: ArrowUpRight },
  { href: "/library", label: "Learning library", detail: "Resources for exploration", icon: BookOpen },
  { href: "/register", label: "Registration", detail: "Applications are unavailable on this public site", icon: ArrowDown },
];

function isCurrentPath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/academy") return pathname === "/academy" || pathname.startsWith("/courses") || pathname.startsWith("/academic") || pathname.startsWith("/jobs") || pathname.startsWith("/government") || pathname.startsWith("/library") || pathname.startsWith("/future") || pathname.startsWith("/register");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [academyOpen, setAcademyOpen] = useState(false);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    setMobileOpen(false);
    setAcademyOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen && !academyOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setAcademyOpen(false);
      }
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [mobileOpen, academyOpen]);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" aria-label="GDI International home" className="site-brand">
          <Image
            src="/images/gdi-logo.webp"
            alt="GDI International Gem and Jewellery Academy"
            width={1254}
            height={1254}
            priority
            sizes="(max-width: 640px) 70px, 82px"
            className="site-brand__mark"
          />
          <span className="site-brand__copy">
            <span className="site-brand__name">GDI International</span>
            <span className="site-brand__caption">Gem & Jewellery Academy</span>
          </span>
        </Link>

        <button
          type="button"
          className="nav-mobile-toggle"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="primary-navigation"
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <nav id="primary-navigation" aria-label="Main navigation" className={`nav-links${mobileOpen ? " nav-links--open" : ""}`}>
          {publicLinks.map((item) => {
            const active = isCurrentPath(pathname, item.href);
            const isAcademy = item.href === "/academy";
            return (
              <div
                key={item.href}
                className={`nav-item${active ? " nav-item--active" : ""}${isAcademy ? " nav-item--academy" : ""}`}
                onMouseEnter={() => {
                  if (isAcademy && window.matchMedia("(min-width: 1081px)").matches) setAcademyOpen(true);
                }}
                onMouseLeave={() => {
                  if (isAcademy && window.matchMedia("(min-width: 1081px)").matches) setAcademyOpen(false);
                }}
              >
                <Link
                  href={item.href}
                  className="nav-link"
                  aria-current={active ? "page" : undefined}
                  onClick={() => !mobileOpen && setAcademyOpen(false)}
                >
                  {item.label}
                </Link>
                {isAcademy ? (
                  <button
                    className="nav-academy-toggle"
                    type="button"
                    aria-label={academyOpen ? "Close Academy menu" : "Open Academy menu"}
                    aria-expanded={academyOpen}
                    aria-controls="academy-submenu"
                    onClick={() => setAcademyOpen((open) => !open)}
                  >
                    <ChevronDown aria-hidden="true" />
                  </button>
                ) : null}
                {isAcademy ? (
                  <div id="academy-submenu" className={`academy-dropdown${academyOpen ? " academy-dropdown--open" : ""}`}>
                    <div className="academy-dropdown__heading">
                      <span className="academy-dropdown__icon"><Gem aria-hidden="true" /></span>
                      <span><strong>GDI Academy</strong><small>Explore learning & opportunities</small></span>
                    </div>
                    {academyLinks.map(({ href, label, detail, icon: Icon }) => (
                      <Link key={href} href={href} className="academy-dropdown__link">
                        <Icon aria-hidden="true" />
                        <span><strong>{label}</strong><small>{detail}</small></span>
                        <ArrowUpRight aria-hidden="true" className="academy-dropdown__arrow" />
                      </Link>
                    ))}
                    <p className="academy-dropdown__note">Course outlines are for private academic review; delivery and enrollment details remain unconfirmed.</p>
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
        <div className="site-header__actions">
          <Link href="/#contact" className="header-contact">Contact <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </div>
      {mobileOpen ? <button aria-label="Dismiss navigation overlay" className="nav-backdrop" onClick={() => setMobileOpen(false)} /> : null}
    </header>
  );
}
