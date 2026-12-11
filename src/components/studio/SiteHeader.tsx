"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Arrow, MenuIcon } from "@/components/studio/StudioIcons";
import { BrandLogo } from "@/components/studio/StudioMedia";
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
  const [servicesExpanded, setServicesExpanded] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);

  function openMenu() {
    drawer.current?.showModal();
    setMenuOpen(true);
  }

  function closeMenu() {
    drawer.current?.close();
    setMenuOpen(false);
  }

  const topLinks = [
    { label: "Home", href: "/", num: "01" },
    { label: "About", href: "/about", num: "02" },
  ];

  const bottomLinks = [
    { label: "Gallery", href: "/gallery", num: "04" },
    { label: "Feedback", href: "/testimonials", num: "05" },
    { label: "Contact", href: "/contact", num: "06" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#151618]/95 backdrop-blur-xl">
      <div className="studio-shell flex h-17 items-center justify-between gap-3 md:h-20">
        <BrandLogo src={logoUrl} studioName={businessName} href="/" />
        <div className="flex items-center gap-3">
          <Link href="/contact" className="studio-button hidden lg:inline-flex">
            Book a consultation <Arrow className="size-4" />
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
        aria-labelledby="navigation-title"
        onClose={() => setMenuOpen(false)}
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
                  className="group grid min-h-16 grid-cols-[1.75rem_minmax(0,1fr)_1.25rem] items-center gap-3 px-1 py-3 transition-colors hover:bg-white/[0.03] sm:min-h-18"
                >
                  <span
                    className="text-xs font-semibold tracking-wider text-[#ff6b74]"
                    aria-hidden="true"
                  >
                    {item.num}
                  </span>
                  <span className="text-2xl font-medium tracking-[-0.03em] text-white transition-colors group-hover:text-[#ff9297] sm:text-3xl">
                    {item.label}
                  </span>
                  <Arrow className="size-4 justify-self-end text-[#ff6b74] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              ))}

              {/* 03 Services with matching typography & sleek dropdown */}
              <div>
                <button
                  type="button"
                  aria-expanded={servicesExpanded}
                  onClick={() => setServicesExpanded((prev) => !prev)}
                  className="group grid min-h-16 w-full grid-cols-[1.75rem_minmax(0,1fr)_1.25rem] items-center gap-3 px-1 py-3 text-left transition-colors hover:bg-white/[0.03] sm:min-h-18"
                >
                  <span
                    className="text-xs font-semibold tracking-wider text-[#ff6b74]"
                    aria-hidden="true"
                  >
                    03
                  </span>
                  <span className="text-2xl font-medium tracking-[-0.03em] text-white transition-colors group-hover:text-[#ff9297] sm:text-3xl">
                    Services
                  </span>
                  <ChevronDown
                    className={`size-4 justify-self-end text-[#ff6b74] transition-transform duration-200 ${
                      servicesExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {servicesExpanded && (
                  <div className="mb-3 ml-8 border-l border-[#ff6b74]/30 pl-4">
                    <Link
                      href="/services"
                      onClick={closeMenu}
                      className="group flex min-h-11 items-center justify-between border-b border-white/10 py-2 text-base font-medium tracking-[-0.02em] text-[#ff9297] transition-colors hover:text-white sm:text-lg"
                    >
                      <span>All Services</span>
                      <Arrow className="size-3.5 text-[#ff6b74]" />
                    </Link>
                    <div className="divide-y divide-white/10">
                      {services.map((service) => (
                        <Link
                          key={service.id}
                          href={`/services/${service.slug}`}
                          onClick={closeMenu}
                          className="group flex min-h-11 items-center justify-between gap-3 py-2 text-base font-medium tracking-[-0.02em] text-stone-200 transition-colors hover:text-[#ff9297] sm:text-lg"
                        >
                          <span className="truncate">{service.title}</span>
                          <Arrow className="size-3.5 shrink-0 text-[#ff6b74] opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {bottomLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="group grid min-h-16 grid-cols-[1.75rem_minmax(0,1fr)_1.25rem] items-center gap-3 px-1 py-3 transition-colors hover:bg-white/[0.03] sm:min-h-18"
                >
                  <span
                    className="text-xs font-semibold tracking-wider text-[#ff6b74]"
                    aria-hidden="true"
                  >
                    {item.num}
                  </span>
                  <span className="text-2xl font-medium tracking-[-0.03em] text-white transition-colors group-hover:text-[#ff9297] sm:text-3xl">
                    {item.label}
                  </span>
                  <Arrow className="size-4 justify-self-end text-[#ff6b74] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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
              Book a consultation <Arrow className="size-4" />
            </Link>
          </div>
        </div>
      </dialog>
    </header>
  );
}
