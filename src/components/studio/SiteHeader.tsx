"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { MenuIcon } from "@/components/studio/StudioIcons";
import { BrandLogo } from "@/components/studio/StudioMedia";
import { useServiceLanguage } from "@/components/studio/ServiceLanguageContext";
import type { ServiceItem } from "@/types/cms";

export function SiteHeader({
  logoUrl,
  businessName,
  services,
}: {
  logoUrl: string;
  businessName: string;
  services: ServiceItem[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuClosing, setMenuClosing] = useState(false);
  const [servicesExpanded, setServicesExpanded] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const { language, setLanguage } = useServiceLanguage();
  const drawer = useRef<HTMLDialogElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!langMenuOpen) return;
    function handlePointerDown(event: MouseEvent) {
      if (!langMenuRef.current?.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setLangMenuOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [langMenuOpen]);

  function openMenu() {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMenuClosing(false);
    drawer.current?.showModal();
    setMenuOpen(true);
  }

  function closeMenu() {
    if (menuClosing || !drawer.current?.open) return;
    setMenuClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      drawer.current?.close();
      setMenuOpen(false);
      setMenuClosing(false);
      closeTimerRef.current = null;
    }, 280);
  }

  const topLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
  ];

  const bottomLinks = [
    { label: "Gallery", href: "/gallery" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="relative z-40 bg-[#000000]">
      <div className="studio-shell flex h-17 items-center justify-between gap-3 md:h-20">
        <BrandLogo src={logoUrl} studioName={businessName} href="/" />
        <div className="flex items-center gap-2 sm:gap-3">
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={langMenuOpen}
              aria-label="Select service language"
              className="inline-flex h-9 items-center gap-2 rounded-none bg-transparent px-2 text-[11px] font-semibold tracking-wide whitespace-nowrap text-white transition-colors hover:text-[#ff9297] sm:h-[44px] sm:px-2.5 sm:text-xs"
            >
              <span>{language === "ml" ? "മലയാളം" : "ENGLISH"}</span>
              <ChevronDown
                className={`size-3.5 text-stone-300 transition-transform duration-200 ${
                  langMenuOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {langMenuOpen && (
              <div
                role="listbox"
                aria-label="Service language"
                className="absolute top-full right-0 z-50 mt-1.5 min-w-[8.5rem] overflow-hidden rounded-lg bg-[#18191c] p-1 shadow-xl"
              >
                {[
                  { code: "en" as const, label: "ENGLISH" },
                  { code: "ml" as const, label: "മലയാളം" },
                ].map((opt) => {
                  const active = language === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setLanguage(opt.code);
                        setLangMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs font-semibold tracking-wide transition-colors ${
                        active
                          ? "bg-[#bc1520] text-white"
                          : "text-stone-200 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <Link href="/contact" className="studio-button hidden lg:inline-flex">
            Book a consultation
          </Link>
          <button
            type="button"
            onClick={openMenu}
            className="grid size-11 place-items-center rounded-lg text-white hover:text-[#ff9297]"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="site-navigation"
            aria-label="Open menu"
          >
            <span className="block size-6">
              <MenuIcon open={false} />
            </span>
          </button>
        </div>
      </div>

      <dialog
        id="site-navigation"
        ref={drawer}
        data-closing={menuClosing ? "true" : undefined}
        aria-labelledby="navigation-title"
        onCancel={(event) => {
          event.preventDefault();
          closeMenu();
        }}
        onClose={() => {
          setMenuOpen(false);
          setMenuClosing(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
        className="menu-drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[30rem] overflow-y-auto overscroll-contain bg-[#131315] text-stone-100 shadow-2xl backdrop:bg-black/70"
      >
        <div className="relative flex min-h-full flex-col overflow-hidden px-6 py-6 sm:px-9 sm:py-8">
          {/* Subtle crimson ambient glow at bottom right matching design */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -bottom-16 size-72 rounded-full bg-[#bc1520]/20 blur-3xl"
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex flex-1 items-center gap-4">
              <h2
                id="navigation-title"
                className="shrink-0 text-xs font-medium tracking-[0.16em] text-stone-200 uppercase"
              >
                <span className="text-[#ff6b74]" aria-hidden="true">
                  /
                </span>{" "}
                Navigation
              </h2>
              <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="grid size-11 shrink-0 place-items-center rounded-lg border border-[#bc1520]/45 bg-[#1b1718] text-white transition-colors hover:bg-[#bc1520]"
            >
              <span className="block size-5">
                <MenuIcon open />
              </span>
            </button>
          </div>

          <nav aria-label="Main navigation" className="relative z-10 my-auto py-8">
            <div className="divide-y divide-white/10 border-b border-white/10">
              {topLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="group flex min-h-16 items-center px-1 py-3 transition-colors hover:bg-white/[0.03] sm:min-h-18"
                >
                  <span className="text-2xl font-medium tracking-[-0.03em] text-white transition-colors group-hover:text-[#ff9297] sm:text-3xl">
                    {item.label}
                  </span>
                </Link>
              ))}

              {/* Services with matching typography & sleek dropdown */}
              <div>
                <button
                  type="button"
                  aria-expanded={servicesExpanded}
                  onClick={() => setServicesExpanded((prev) => !prev)}
                  className="group flex min-h-16 w-full items-center justify-between gap-3 px-1 py-3 text-left transition-colors hover:bg-white/[0.03] sm:min-h-18"
                >
                  <span className="text-2xl font-medium tracking-[-0.03em] text-white transition-colors group-hover:text-[#ff9297] sm:text-3xl">
                    Services
                  </span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-[#ff6b74] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      servicesExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  aria-hidden={!servicesExpanded}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    servicesExpanded
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="mb-3 ml-2 pl-4">
                      <Link
                        href="/services"
                        onClick={closeMenu}
                        tabIndex={servicesExpanded ? undefined : -1}
                        className="group flex min-h-10 items-center py-1.5 text-base font-medium tracking-[-0.02em] text-[#ff9297] transition-colors hover:text-white sm:text-lg"
                      >
                        <span>All Services</span>
                      </Link>
                      <div>
                        {services.map((service) => (
                          <Link
                            key={service.id}
                            href={`/services/${service.slug}`}
                            onClick={closeMenu}
                            tabIndex={servicesExpanded ? undefined : -1}
                            className="group flex min-h-10 items-center py-1.5 text-base font-medium tracking-[-0.02em] text-stone-200 transition-colors hover:text-[#ff9297] sm:text-lg"
                          >
                            <span className="truncate">{service.title}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {bottomLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="group flex min-h-16 items-center px-1 py-3 transition-colors hover:bg-white/[0.03] sm:min-h-18"
                >
                  <span className="text-2xl font-medium tracking-[-0.03em] text-white transition-colors group-hover:text-[#ff9297] sm:text-3xl">
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>
          </nav>

          <div className="relative z-10 pt-2">
            <Link
              href="/contact"
              onClick={closeMenu}
              className="studio-button inline-flex px-5"
            >
              Book a consultation
            </Link>
          </div>
        </div>
      </dialog>
    </header>
  );
}
