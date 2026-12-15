"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { Arrow } from "@/components/studio/StudioIcons";
import { BrandLogo } from "@/components/studio/StudioMedia";
import { buildWhatsAppUrl, formatPhoneDisplay } from "@/lib/whatsapp";
import { buildTelHref } from "@/lib/business-info";
import type { ServiceItem, SiteSettings } from "@/types/cms";

const FOOTER_NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Gallery", href: "/gallery" },
  { label: "Customer Feedback", href: "/testimonials" },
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
        className="flex min-h-11 w-full items-center justify-between text-left text-sm font-semibold text-white md:hidden"
      >
        <span>{title}</span>
        <span className="grid size-8 place-items-center rounded-md bg-white/5 text-[#ff9297]">
          {open ? <Minus className="size-4" /> : <Plus className="size-4" />}
        </span>
      </button>
      <h2 className="hidden text-sm font-semibold text-white md:block">{title}</h2>
      <div className={`${open ? "mt-2 block" : "hidden"} md:mt-2 md:block`}>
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
  const copyrightText =
    settings?.copyright_text || `${businessName}. All rights reserved.`;

  const socials = [
    { label: "Instagram", href: settings?.instagram_url },
    { label: "Facebook", href: settings?.facebook_url },
    { label: "YouTube", href: settings?.youtube_url },
  ].filter((item) => Boolean(item.href));

  function toggle(key: string) {
    setOpenSection((prev) => (prev === key ? null : key));
  }

  return (
    <footer
      className={`${flushTop ? "mt-0" : "mt-14"} border-t border-white/5 bg-[#101113]`}
    >
      <div className="studio-shell pt-10 pb-8 md:pt-14">
        <div className="grid gap-x-10 gap-y-5 md:grid-cols-2 md:gap-y-8 lg:grid-cols-4">
          <div className="flex items-start gap-4 pb-2 text-left md:flex-col md:items-start md:gap-0 md:pb-0">
            <div className="shrink-0">
              <BrandLogo
                src={settings?.logo_url || ""}
                studioName={businessName}
                href="/"
                footer
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white md:mt-3">
                {businessName}
              </p>
              {settings?.footer_description && (
                <p className="mt-1.5 max-w-[30ch] text-xs leading-5 text-stone-400 md:mt-2 md:text-sm md:leading-6">
                  {settings.footer_description}
                </p>
              )}
              {socials.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 md:mt-4 md:gap-3">
                  {socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-9 items-center gap-1 rounded-md border border-white/10 px-3 text-xs font-medium text-stone-300 transition-colors hover:border-[#ff9297]/50 hover:text-[#ff9297]"
                    >
                      {social.label} <Arrow className="size-3" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          <FooterAccordion
            title="Navigation"
            open={openSection === "nav"}
            onToggle={() => toggle("nav")}
          >
            <nav aria-label="Footer navigation">
              <ul className="space-y-0.5">
                {FOOTER_NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-9 items-center text-sm text-stone-300 transition-colors hover:text-[#ff9297]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </FooterAccordion>

          <FooterAccordion
            title="Services"
            open={openSection === "services"}
            onToggle={() => toggle("services")}
          >
            <nav aria-label="Services navigation">
              {services.length > 0 ? (
                <ul className="space-y-0.5">
                  {services.slice(0, 6).map((service) => (
                    <li key={service.id}>
                      <Link
                        href={`/services/${service.slug}`}
                        className="inline-flex min-h-9 items-center text-sm text-stone-300 transition-colors hover:text-[#ff9297]"
                      >
                        {service.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-stone-400">
                  Explore detailing services in our studio.
                </p>
              )}
            </nav>
          </FooterAccordion>

          {/* Visit the studio always visible on both mobile and desktop */}
          <div className="pt-2 text-center md:pt-0 md:text-left">
            <h2 className="text-sm font-semibold text-white">Visit the studio</h2>
            <div className="mt-3 space-y-2 text-sm leading-6 text-stone-300">
              {(settings?.business_address || settings?.studio_location) && (
                <p>{settings?.business_address || settings?.studio_location}</p>
              )}
              {(settings?.opening_hours || settings?.studio_hours) && (
                <p className="text-stone-400">
                  {settings?.opening_hours || settings?.studio_hours}
                </p>
              )}
            </div>
            <div className="mt-3 flex flex-col items-center gap-1 md:items-start">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-[#ff9297] hover:text-white"
                >
                  <span>
                    {formatPhoneDisplay(settings?.whatsapp_number) || "WhatsApp"}
                    {settings?.whatsapp_number ? " (WhatsApp)" : ""}
                  </span>{" "}
                  <Arrow className="size-3.5 shrink-0" />
                </a>
              )}
              {settings?.contact_phone && (
                <a
                  href={buildTelHref(settings.contact_phone) ?? `tel:${settings.contact_phone}`}
                  className="inline-flex min-h-9 items-center gap-2 text-sm text-stone-200 hover:text-[#ff9297]"
                >
                  {formatPhoneDisplay(settings.contact_phone) || settings.contact_phone}{" "}
                  <Arrow className="size-3.5 shrink-0" />
                </a>
              )}
              {settings?.contact_email && (
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="inline-flex min-h-9 items-center gap-2 text-sm text-stone-200 hover:text-[#ff9297]"
                >
                  {settings.contact_email} <Arrow className="size-3.5 shrink-0" />
                </a>
              )}
              {settings?.google_maps_url && (
                <a
                  href={settings.google_maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-9 items-center gap-2 text-xs text-stone-400 hover:text-white"
                >
                  Open in Google Maps <Arrow className="size-3 shrink-0" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 text-center text-sm text-stone-400 md:text-left">
          © {new Date().getFullYear()} {copyrightText}
        </div>
      </div>
    </footer>
  );
}
