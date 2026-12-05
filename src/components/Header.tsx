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
  // Sale sits right after the catalogue in the accent colour, with the homes
  // that are built and available now nested under it (Kyle, 2026-11-29: one
  // Sale tab, "Available Now" inside it). Until then neither page had a link
  // in the header.
  {
    href: "/homes-on-sale",
    key: "sale",
    accent: true,
    children: [
      { href: "/homes-on-sale", key: "saleAll" },
      { href: "/homes-on-sale/clearance", key: "availableNow" },
    ],
  },
  { href: "/design-your-home", key: "designYourHome" },
  { href: "/locations", key: "locations" },
  { href: "/showroom", key: "showroom" },
  { href: "/guides", key: "guides" },
  { href: "/blog", key: "blog" },
  // Menu only: the bar is capped at 1216px (max-w-7xl), so more screen does
  // not make more room, and eleven labels push the phone button off the edge
  // in Spanish (measured 2026-11-29). Resources stays in the menu and the
  // footer on every page.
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
      {/* The header is fixed over the top of the page (h-16, its 1px border and
          the notch inset), so this spacer holds its place in the flow on every
          page. Until 2026-12-05 the only offset was a margin on the sale bar,
          and each hero carried pt-32 to clear the header when no bar showed;
          with the heroes shortened, a dismissed or ended sale put the heading
          behind the header. */}
      <div aria-hidden="true" style={{ height: "calc(4rem + 1px + env(safe-area-inset-top, 0px))" }} />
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

            <nav className={`${fullNav ? "hidden xl:flex" : "hidden"} items-center gap-4`}>
              {navLinks.filter((link) => !("menuOnly" in link)).map((link) => {
                const linkClass = `${link.key === "showroom" ? "hidden xl:inline " : ""}whitespace-nowrap text-xs transition-colors duration-300 ${
                  "accent" in link
                    ? "font-bold text-[var(--color-orange-text)] hover:text-[var(--color-charcoal)]"
                    : "font-medium text-[var(--color-charcoal)]/80 hover:text-[var(--color-teal)]"
                }`;
                // Showroom stays xl-only in the desktop bar, as before the bar
                // itself moved to xl. The mobile menu always lists it.
                if (!("children" in link)) {
                  return (
                    <Link key={link.href} href={link.href} className={linkClass}>
                      {t(`nav.${link.key}`)}
                    </Link>
                  );
                }
                // A link with a panel under it. The panel opens on hover and
                // whenever focus is inside the group, so a keyboard user tabs
                // from "Sale" straight into its two links; the top link works
                // by itself for anyone who never opens it. pt-3 bridges the gap
                // so the pointer does not leave the group on the way down.
                return (
                  <div key={link.href} className="relative group">
                    <Link href={link.href} className={`${linkClass} inline-flex items-center gap-1`}>
                      {t(`nav.${link.key}`)}
                      <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" focusable="false">
                        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                      </svg>
                    </Link>
                    <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity duration-150 absolute left-0 top-full pt-3 z-50">
                      <ul className="min-w-[12rem] rounded-lg border border-[var(--color-charcoal)]/10 bg-white py-2 shadow-lg">
                        {link.children.map((child) => (
                          <li key={child.key}>
                            <Link
                              href={child.href}
                              className="block whitespace-nowrap px-4 py-2 text-sm font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-cream)] hover:text-[var(--color-teal)]"
                            >
                              {t(`nav.${child.key}`)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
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
                <div key={link.href} className="flex flex-col gap-3">
                  <Link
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
                  {"children" in link &&
                    link.children
                      // The parent row above already goes to the first child's page.
                      .filter((child) => child.href !== link.href)
                      .map((child) => (
                        <Link
                          key={child.key}
                          href={child.href}
                          onClick={closeMenu}
                          className="ml-4 border-l-2 border-[var(--color-orange)] pl-3 py-1 text-base font-medium text-[var(--color-charcoal)]/80 hover:text-[var(--color-teal)]"
                        >
                          {t(`nav.${child.key}`)}
                        </Link>
                      ))}
                </div>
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
