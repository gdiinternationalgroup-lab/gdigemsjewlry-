"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChevronDown,
  Gem,
  GraduationCap,
  Images,
  Library,
  MapPin,
  Menu,
  Radio,
  ShoppingBag,
  Sparkles,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";

const OFFICIAL_NAME = "GDI International Academy of Gem and Jewelry";
type MenuKey = "academy" | "service-hub" | "store";

type SubmenuLink = {
  href: string;
  label: string;
  detail: string;
  icon: LucideIcon;
};

type Submenu = {
  title: string;
  description: string;
  icon: LucideIcon;
  items: readonly SubmenuLink[];
};

const submenus: Record<MenuKey, Submenu> = {
  academy: {
    title: "GDI Academy",
    description: "Learning information and opportunities",
    icon: Gem,
    items: [
      { href: "/academy", label: "Overview", detail: "Academy information", icon: GraduationCap },
      { href: "/courses", label: "Courses", detail: "Twelve proposed course outlines", icon: BookOpen },
      { href: "/jobs", label: "Job Opportunities", detail: "Verified vacancy information only", icon: BriefcaseBusiness },
      { href: "/higher-education", label: "Higher Education", detail: "Pathway information and review notes", icon: GraduationCap },
      { href: "/government", label: "Government Opportunities", detail: "Public opportunity information", icon: Building2 },
      { href: "/library", label: "Learning Library", detail: "Public learning resources", icon: Library },
      { href: "/register", label: "Registration", detail: "Online registration is unavailable", icon: ArrowUpRight },
    ],
  },
  "service-hub": {
    title: "Service Hub",
    description: "Public information and future-facing concepts",
    icon: Sparkles,
    items: [
      { href: "/service-hub", label: "Overview", detail: "Service Hub information", icon: Sparkles },
      { href: "/service-hub/international-partnership", label: "International Partnership", detail: "Discussion models; no partners announced", icon: Building2 },
      { href: "/service-hub/global-events", label: "Global Events", detail: "Verified announcements only", icon: CalendarDays },
      { href: "/service-hub/global-tours", label: "Global Tours", detail: "Educational and industry tour information", icon: MapPin },
    ],
  },
  store: {
    title: "Online Store",
    description: "Two independent showroom previews",
    icon: ShoppingBag,
    items: [
      { href: "/shop", label: "Store Overview", detail: "Shop previews and availability notice", icon: ShoppingBag },
      { href: "/shop/gem-jewelry", label: "Gem & Jewelry Shop", detail: "Gem and jewellery category preview", icon: Gem },
      { href: "/shop/machines-equipment-materials", label: "Machines, Equipment & Materials Shop", detail: "Tools and materials category preview", icon: Wrench },
    ],
  },
};

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/academy", label: "Academy", menu: "academy" as const },
  { href: "/service-hub", label: "Service Hub", menu: "service-hub" as const },
  { href: "/shop", label: "Online Store", menu: "store" as const },
  { href: "/about", label: "About" },
  { href: "/live", label: "Live", icon: Radio },
  { href: "/portfolio", label: "Portfolio", icon: Images },
  { href: "/#contact", label: "Contact", contact: true },
] as const;

function isCurrentPath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/academy") {
    return [
      "/academy", "/courses", "/academic", "/higher-education", "/jobs",
      "/government", "/library", "/future", "/register",
    ].some((base) => pathname === base || pathname.startsWith(`${base}/`));
  }
  if (href === "/service-hub") return pathname === href || pathname.startsWith(`${href}/`);
  if (href === "/shop") return pathname === href || pathname.startsWith(`${href}/`);
  if (href === "/live") return pathname === "/live" || pathname === "/international-market";
  if (href === "/#contact") return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isDesktopNavigation() {
  return typeof window !== "undefined" && window.matchMedia("(min-width: 1081px)").matches;
}

export function Navbar() {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const menuToggleRefs = useRef<Record<MenuKey, HTMLButtonElement | null>>({
    academy: null,
    "service-hub": null,
    store: null,
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen && !openMenu) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (mobileOpen) {
        setMobileOpen(false);
        setOpenMenu(null);
        window.requestAnimationFrame(() => mobileToggleRef.current?.focus());
        return;
      }
      if (openMenu) {
        const menu = openMenu;
        setOpenMenu(null);
        window.requestAnimationFrame(() => menuToggleRefs.current[menu]?.focus());
      }
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [mobileOpen, openMenu]);

  const closeNavigation = () => {
    setMobileOpen(false);
    setOpenMenu(null);
  };

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" aria-label={`${OFFICIAL_NAME} home`} className="site-brand" onClick={closeNavigation}>
          <Image
            src="/images/gdi-logo.webp"
            alt=""
            width={1254}
            height={1254}
            priority
            sizes="(max-width: 640px) 52px, 68px"
            className="site-brand__mark"
          />
          <span className="site-brand__copy">
            <span className="site-brand__name">{OFFICIAL_NAME}</span>
          </span>
        </Link>

        <button
          ref={mobileToggleRef}
          type="button"
          className="nav-mobile-toggle"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="primary-navigation"
          onClick={() => {
            setMobileOpen((open) => !open);
            setOpenMenu(null);
          }}
        >
          {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <nav
          id="primary-navigation"
          aria-label="Main navigation"
          className={`nav-links${mobileOpen ? " nav-links--open" : ""}`}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpenMenu(null);
          }}
        >
          {publicLinks.map((item) => {
            const active = isCurrentPath(pathname, item.href);
            const menu = "menu" in item ? item.menu : undefined;
            const menuData = menu ? submenus[menu] : undefined;
            const MenuIcon: LucideIcon = menuData?.icon ?? Gem;
            const ItemIcon = "icon" in item ? item.icon : undefined;
            const menuOpen = menu ? openMenu === menu : false;

            return (
              <div
                key={item.href}
                className={`nav-item${active ? " nav-item--active" : ""}${menu ? " nav-item--has-menu" : " nav-item--plain"}${"contact" in item && item.contact ? " nav-item--contact" : ""}`}
                onMouseEnter={() => {
                  if (menu && isDesktopNavigation()) setOpenMenu(menu);
                }}
                onMouseLeave={() => {
                  if (menu && isDesktopNavigation()) setOpenMenu((current) => current === menu ? null : current);
                }}
                onKeyDown={(event) => {
                  if (!menu || event.key !== "ArrowDown") return;
                  event.preventDefault();
                  setOpenMenu(menu);
                  window.requestAnimationFrame(() => {
                    document.getElementById(submenuId(menu))?.querySelector<HTMLAnchorElement>("a")?.focus();
                  });
                }}
              >
                <Link
                  href={item.href}
                  className={`nav-link${"contact" in item && item.contact ? " nav-link--contact" : ""}`}
                  aria-current={active ? "page" : undefined}
                  onClick={closeNavigation}
                >
                  {ItemIcon ? <ItemIcon aria-hidden="true" className="nav-link__icon" /> : null}
                  <span>{item.label}</span>
                  {"contact" in item && item.contact ? <ArrowUpRight aria-hidden="true" className="nav-contact-arrow" /> : null}
                </Link>
                {menu && menuData ? (
                  <>
                    <button
                      ref={(node) => { menuToggleRefs.current[menu] = node; }}
                      className="nav-academy-toggle"
                      type="button"
                      aria-label={`${menuOpen ? "Close" : "Open"} ${item.label} menu`}
                      aria-haspopup="true"
                      aria-expanded={menuOpen}
                      aria-controls={submenuId(menu)}
                      onClick={() => setOpenMenu((current) => current === menu ? null : menu)}
                    >
                      <ChevronDown aria-hidden="true" />
                    </button>
                    <div id={submenuId(menu)} className={`academy-dropdown${menuOpen ? " academy-dropdown--open" : ""}`} aria-label={`${item.label} submenu`}>
                      <div className="academy-dropdown__heading">
                        <span className="academy-dropdown__icon"><MenuIcon aria-hidden="true" /></span>
                        <span><strong>{menuData.title}</strong><small>{menuData.description}</small></span>
                      </div>
                      {menuData.items.map(({ href, label, detail, icon: Icon }) => (
                        <Link key={href} href={href} className="academy-dropdown__link" onClick={closeNavigation}>
                          <Icon aria-hidden="true" />
                          <span><strong>{label}</strong><small>{detail}</small></span>
                          <ArrowUpRight aria-hidden="true" className="academy-dropdown__arrow" />
                        </Link>
                      ))}
                      {menu === "academy" ? (
                        <p className="academy-dropdown__note">Course information is shared for review; delivery, enrollment and qualifications remain unconfirmed.</p>
                      ) : menu === "service-hub" ? (
                        <p className="academy-dropdown__note">Informational pages only. No requests, bookings, applications or reservations are processed.</p>
                      ) : (
                        <p className="academy-dropdown__note">Showroom preview only. Product listings and purchasing are unavailable.</p>
                      )}
                    </div>
                  </>
                ) : null}
              </div>
            );
          })}
        </nav>
      </div>
      {mobileOpen ? <button aria-label="Dismiss navigation overlay" className="nav-backdrop" onClick={closeNavigation} /> : null}
    </header>
  );
}

function submenuId(menu: MenuKey) {
  return `${menu.replace(/-/g, "-")}-submenu`;
}
