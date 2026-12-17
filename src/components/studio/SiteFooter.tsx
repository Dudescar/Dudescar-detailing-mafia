"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowUp, MapPin, Minus, Plus } from "lucide-react";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { buildWhatsAppUrl, formatPhoneDisplay } from "@/lib/whatsapp";
import { buildTelHref } from "@/lib/business-info";
import type { ServiceItem, SiteSettings } from "@/types/cms";

const FOOTER_NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
];

function FooterAccordion({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="border-b border-white/10 pb-3 md:border-b-0 md:pb-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-11 w-full items-center justify-between text-left text-xl font-bold leading-none tracking-[-0.03em] text-white uppercase md:hidden"
      >
        <span>{title}</span>
        {open ? (
          <Minus className="size-4 text-white" />
        ) : (
          <Plus className="size-4 text-white" />
        )}
      </button>
      <h2 className="hidden text-xl font-bold leading-none tracking-[-0.03em] text-white uppercase md:block lg:text-2xl">
        {title}
      </h2>
      <div className={`${open ? "mt-3 block" : "hidden"} md:mt-4 md:block`}>
        {children}
      </div>
    </div>
  );
}

export function SiteFooter({
  settings,
  services,
  flushTop = false,
}: {
  settings: SiteSettings | null;
  services: ServiceItem[];
  flushTop?: boolean;
}) {
  const [openSection, setOpenSection] = useState<string | null>(null);

  const businessName =
    settings?.business_name || settings?.studio_name || "Dudes Car Detailing Mafia";
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    `Hello ${businessName}, I would like to enquire about car detailing services.`
  );
  const rawCopyright = settings?.copyright_text?.trim();
  const copyrightText = rawCopyright
    ? /all rights reserved/i.test(rawCopyright)
      ? rawCopyright
      : `${rawCopyright}. All rights reserved.`
    : `${businessName}. All rights reserved.`;

  const socials: Array<{
    label: string;
    href: string;
    icon: ReactNode;
  }> = [
    {
      label: "Instagram",
      href: settings?.instagram_url?.trim() || "",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      ),
    },
    {
      label: "YouTube",
      href: settings?.youtube_url?.trim() || "",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3z" />
        </svg>
      ),
    },
    {
      label: "WhatsApp",
      href: whatsappUrl || "",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
          <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
          <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
        </svg>
      ),
    },
    {
      label: "Facebook",
      href: settings?.facebook_url?.trim() || "",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      ),
    },
    {
      label: "Studio Location",
      href: settings?.google_maps_url?.trim() || "",
      icon: <MapPin className="size-4" aria-hidden="true" />,
    },
  ].filter((item) => Boolean(item.href));

  function toggle(key: string) {
    setOpenSection((prev) => (prev === key ? null : key));
  }

  return (
    <footer
      className={`${flushTop ? "mt-0" : "mt-14"} border-t border-white/5 bg-[#0e0f11] text-white`}
    >
      <div className="studio-shell pt-10 pb-7 md:pt-14 md:pb-9">
        <div className="grid gap-y-6 md:grid-cols-2 md:gap-x-10 md:gap-y-10 lg:grid-cols-4">
          <ScrollReveal variant="card" delay={0}>
            <FooterAccordion
              title="Navigation"
              open={openSection === "nav"}
              onToggle={() => toggle("nav")}
            >
              <nav aria-label="Footer navigation">
                <ul className="space-y-1.5">
                  {FOOTER_NAV.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="inline-flex min-h-7 items-center text-[11px] font-medium tracking-[0.08em] text-white/85 uppercase transition-colors hover:text-[#ff9297]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </FooterAccordion>
          </ScrollReveal>

          <ScrollReveal variant="card" delay={0.08}>
            <FooterAccordion
              title="Services"
              open={openSection === "services"}
              onToggle={() => toggle("services")}
            >
              <nav aria-label="Services navigation">
                {services.length > 0 ? (
                  <ul className="space-y-1.5">
                    {services.slice(0, 6).map((service) => (
                      <li key={service.id}>
                        <Link
                          href={`/services/${service.slug}`}
                          className="inline-flex min-h-7 items-center text-[11px] font-medium tracking-[0.08em] text-white/85 uppercase transition-colors hover:text-[#ff9297]"
                        >
                          {service.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] font-medium tracking-[0.08em] text-white/80 uppercase">
                    Explore detailing services in our studio.
                  </p>
                )}
              </nav>
            </FooterAccordion>
          </ScrollReveal>

          <ScrollReveal variant="card" delay={0.16}>
            <FooterAccordion
              title="Follow"
              open={openSection === "follow"}
              onToggle={() => toggle("follow")}
            >
              {socials.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  {socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      className="grid size-10 place-items-center rounded-lg border border-white/15 bg-white/[0.04] text-white transition-colors hover:border-[#bc1520] hover:bg-[#bc1520] hover:text-white"
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] font-medium tracking-[0.08em] text-white/75 uppercase">
                  Connect with our studio.
                </p>
              )}
            </FooterAccordion>
          </ScrollReveal>

          <ScrollReveal variant="card" delay={0.24}>
            <div>
              <h2 className="text-xl font-bold leading-none tracking-[-0.03em] text-white uppercase lg:text-2xl">
                Visit the studio
              </h2>
              <div className="mt-4 space-y-1.5 text-[11px] leading-5 font-medium tracking-[0.08em] text-white/85 uppercase">
                {(settings?.business_address || settings?.studio_location) && (
                  <p>{settings?.business_address || settings?.studio_location}</p>
                )}
                {(settings?.opening_hours || settings?.studio_hours) && (
                  <p className="text-white/70">
                    {settings?.opening_hours || settings?.studio_hours}
                  </p>
                )}
                {settings?.whatsapp_number && (
                  <p>
                    <a
                      href={
                        buildTelHref(settings.whatsapp_number) ??
                        whatsappUrl ??
                        `tel:${settings.whatsapp_number}`
                      }
                      className="inline-flex min-h-7 items-center transition-colors hover:text-[#ff9297]"
                    >
                      {formatPhoneDisplay(settings.whatsapp_number) ||
                        settings.whatsapp_number}
                    </a>
                  </p>
                )}
                {settings?.contact_phone && (
                  <p>
                    <a
                      href={buildTelHref(settings.contact_phone) ?? `tel:${settings.contact_phone}`}
                      className="inline-flex min-h-7 items-center transition-colors hover:text-[#ff9297]"
                    >
                      {formatPhoneDisplay(settings.contact_phone) || settings.contact_phone}
                    </a>
                  </p>
                )}
                {settings?.contact_email && (
                  <p>
                    <a
                      href={`mailto:${settings.contact_email}`}
                      className="inline-flex min-h-7 items-center transition-colors hover:text-[#ff9297]"
                    >
                      {settings.contact_email}
                    </a>
                  </p>
                )}
              </div>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal variant="card" delay={0.14}>
          <div className="mt-10 mb-6 md:mt-14 md:mb-8">
            <svg
              viewBox="0 0 1200 135"
              className="block h-auto w-full select-none"
              role="img"
              aria-label="Dudes Car Detailing Mafia"
            >
              <text
                x="600"
                y="112"
                textAnchor="middle"
                textLength="1190"
                lengthAdjust="spacingAndGlyphs"
                fontSize="120"
                fontWeight="800"
                letterSpacing="-2"
                style={{ fontFamily: "inherit" }}
              >
                <tspan fill="#ffffff">DUDES CAR </tspan>
                <tspan fill="#bc1520">DETAILING MAFIA</tspan>
              </text>
            </svg>
          </div>
        </ScrollReveal>

        <div className="grid items-center gap-3 border-t border-white/10 pt-5 text-center text-[11px] font-medium tracking-[0.08em] text-white/75 uppercase md:grid-cols-3">
          <p className="md:text-left">
            © {new Date().getFullYear()} {copyrightText}
          </p>
          <p className="text-center">Crafted by ekodrix</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center justify-center gap-1 uppercase transition-colors hover:text-white md:justify-self-end"
          >
            Back to top <ArrowUp className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
