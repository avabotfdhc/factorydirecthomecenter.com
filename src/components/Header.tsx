"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef, useCallback } from "react";
import { useTranslations } from "next-intl";
import { useLocale } from "@/i18n/LocaleProvider";
import { trackPhoneClick } from "@/lib/analytics";
import { AnnouncementBar } from "./AnnouncementBar";
import { GlobalSearchModal, useGlobalSearch } from "./GlobalSearchModal";
import { LanguageSwitcher } from "./LanguageSwitcher";

// Nav labels come from messages/*.json (header.nav.*).
const navLinks = [
  { href: "/floor-plans", key: "floorPlans" },
  // Sale and clearance sit right after the catalogue and are drawn in the
  // accent colour (Kyle, 2026-11-29): until then the only ways to either page
  // were the announcement bar, while a sale ran, and links further down pages.
  { href: "/homes-on-sale", key: "sale", accent: true },
  { href: "/homes-on-sale/clearance", key: "clearance", accent: true },
  { href: "/design-your-home", key: "designYourHome" },
  { href: "/locations", key: "locations" },
  { href: "/showroom", key: "showroom" },
  { href: "/guides", key: "guides" },
  // Menu only: the bar is capped at 1216px (max-w-7xl) and twelve labels do
  // not fit in it at any screen width (measured 2026-11-29: 24px over in
  // English, 100px in Spanish, with the phone button pushed off the edge).
  // Blog and Resources stay in the menu and the footer on every page.
  { href: "/blog", key: "blog", menuOnly: true },
  { href: "/resources", key: "resources", menuOnly: true },
  { href: "/financing", key: "financing" },
  { href: "/about", key: "about" },
  { href: "/contact-us", key: "contact" },
] as const;

const PhoneIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true" focusable="false">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
);

const SearchIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true" focusable="false">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
  </svg>
);

export function Header() {
  const t = useTranslations("header");
  // The full desktop bar needs about 1080px in English and Spanish, which
  // only fits from xl (1280px); below that, and in Burmese at every width
  // (its labels need about 1220px and max-w-7xl caps the bar at 1216px),
  // the header keeps the hamburger so the phone button is never pushed off
  // the edge. Measured in Chromium 2026-10-13.
  const { locale } = useLocale();
  const fullNav = locale !== "my";
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { open: searchOpen, openSearch, closeSearch } = useGlobalSearch();

  const closeMenu = useCallback(() => {
    setMobileOpen(false);
    toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeMenu();
        return;
      }
      if (e.key === "Tab" && menuRef.current) {
        const focusable = menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    const firstLink = menuRef.current?.querySelector<HTMLElement>("a[href]");
    firstLink?.focus();

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, closeMenu]);

  return (
    <>
      <AnnouncementBar />
      {/* Solid background + shadow so the logo and phone pill never blend into
          content while scrolling; safe-area padding keeps them clear of the
          notch on phones. */}
      <header
        className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm border-b border-[var(--color-charcoal)]/10"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[60] focus:bg-[var(--color-teal)] focus:text-white focus:px-4 focus:py-2 focus:rounded focus:outline-none"
        >
          {t("skip")}
        </a>
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            <Link href="/" className="flex items-center flex-none">
              <Image
                src="/images/logo.png"
                alt="Factory Direct Homes Center"
                width={180}
                height={50}
                className="h-11 sm:h-12 w-auto"
                // Eager, not preloaded: the logo is never the LCP element, and a
                // second preload competes with the hero image for bandwidth.
                loading="eager"
              />
            </Link>

            <nav className={`${fullNav ? "hidden xl:flex" : "hidden"} items-center gap-3.5`}>
              {navLinks.filter((link) => !("menuOnly" in link)).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  // Showroom stays xl-only in the desktop bar, as before the bar
                  // itself moved to xl. The mobile menu always lists it.
                  className={`${link.key === "showroom" ? "hidden xl:inline " : ""}whitespace-nowrap text-xs transition-colors duration-300 ${
                    "accent" in link
                      ? "font-bold text-[var(--color-orange-text)] hover:text-[var(--color-charcoal)]"
                      : "font-medium text-[var(--color-charcoal)]/80 hover:text-[var(--color-teal)]"
                  }`}
                >
                  {t(`nav.${link.key}`)}
                </Link>
              ))}
              <button
                type="button"
                onClick={openSearch}
                aria-label={t("search")}
                title={`${t("search")} (⌘K)`}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full text-[var(--color-charcoal)]/70 hover:text-[var(--color-teal)] hover:bg-[var(--color-cream-dark)] transition-colors"
              >
                <SearchIcon />
              </button>
              <LanguageSwitcher />
              <a
                href="tel:2603081457"
                onClick={() => trackPhoneClick("header_nav", "desktop")}
                className="btn-primary inline-flex items-center gap-1.5 bg-[var(--color-teal)] text-white px-4 py-2.5 text-xs font-bold tracking-wide rounded-full hover:bg-[var(--color-teal-dark)] transition-colors duration-300 whitespace-nowrap"
              >
                <PhoneIcon />
                (260) 308-1457
              </a>
            </nav>

            <div className={`${fullNav ? "xl:hidden " : ""}flex items-center gap-1`}>
              <button
                type="button"
                onClick={openSearch}
                aria-label={t("search")}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full text-[var(--color-charcoal)]/80 hover:text-[var(--color-teal)]"
              >
                <SearchIcon />
              </button>
              <a
                href="tel:2603081457"
                onClick={() => trackPhoneClick("header_mobile", "mobile")}
                className="inline-flex items-center gap-1.5 bg-[var(--color-teal)] text-white px-3.5 py-2.5 text-xs font-bold tracking-wide rounded-full hover:bg-[var(--color-teal-dark)] transition-colors duration-300 whitespace-nowrap"
                aria-label={t("callFull")}
              >
                <PhoneIcon />
                <span className="hidden sm:inline">(260) 308-1457</span>
                <span className="sm:hidden">{t("call")}</span>
              </a>
              <button
                ref={toggleRef}
                onClick={() => setMobileOpen(!mobileOpen)}
                className="inline-flex items-center justify-center w-11 h-11 text-[var(--color-charcoal)]"
                aria-label={t("menu")}
                aria-expanded={mobileOpen}
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false">
                  {mobileOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("menu")}
            className={`${fullNav ? "xl:hidden " : ""}border-t border-[var(--color-charcoal)]/10 bg-white max-h-[calc(100vh-4rem)] overflow-y-auto`}
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className={`text-base transition-colors py-1 ${
                    "accent" in link
                      ? "font-bold text-[var(--color-orange-text)]"
                      : "font-medium text-[var(--color-charcoal)]/80 hover:text-[var(--color-teal)]"
                  }`}
                >
                  {t(`nav.${link.key}`)}
                </Link>
              ))}
              <LanguageSwitcher className="mt-2" />
              <a
                href="tel:2603081457"
                onClick={() => trackPhoneClick("header_mobile_menu", "mobile")}
                className="mt-2 inline-flex items-center justify-center gap-2 bg-[var(--color-teal)] text-white px-6 py-3 text-sm font-bold rounded-lg"
              >
                <PhoneIcon />
                {t("callFull")}
              </a>
            </div>
          </div>
        )}
      </header>

      <GlobalSearchModal open={searchOpen} onClose={closeSearch} />
    </>
  );
}
