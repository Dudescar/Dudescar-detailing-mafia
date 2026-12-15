import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Clock, Phone, MessageCircle, Mail } from "lucide-react";
import { getPublicSiteData } from "@/lib/cms";
import { buildWhatsAppUrl, formatPhoneDisplay } from "@/lib/whatsapp";
import { buildTelHref, getCentralBusinessInfo } from "@/lib/business-info";
import {
  buildBreadcrumbSchema,
  buildLocalBusinessSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";
import { JsonLd } from "@/components/studio/JsonLd";
import { PublicShell } from "@/components/studio/PublicShell";
import { StatCounter } from "@/components/studio/StatCounter";
import { Arrow, ProcessIcon } from "@/components/studio/StudioIcons";
import { StudioImage } from "@/components/studio/StudioMedia";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { settings, hero } = await getPublicSiteData();
  const info = getCentralBusinessInfo(settings);
  const title = "About the Studio";
  const description = `Learn about ${info.businessName} in ${info.fullAddress} — our detailing process, paint protection expertise, and studio standards.`;
  const ogImage =
    settings?.about_image_url || hero?.desktop_image_url || "/detailing-process.png";

  return {
    title,
    description,
    alternates: { canonical: "/about" },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: "/about",
      title: `${title} | ${info.businessName}`,
      description,
      images: [{ url: ogImage, alt: `${info.businessName} studio` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${info.businessName}`,
      description,
      images: [ogImage],
    },
  };
}

export default async function AboutPage() {
  const site = await getPublicSiteData();
  const { settings, stats, processSteps } = site;

  const info = getCentralBusinessInfo(settings);
  const businessName = info.businessName;
  const address = info.fullAddress;
  const hours = info.openingHours;
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    `Hello ${businessName}, I would like to visit your detailing studio.`
  );

  return (
    <PublicShell site={site}>
      <JsonLd
        data={[
          buildLocalBusinessSchema(site),
          buildWebPageSchema({
            path: "/about",
            title: `About the Studio | ${businessName}`,
            description:
              "Learn about Dudes Car Detailing Mafia in Rajakkad (NR City), Idukki, Kerala.",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <section className="studio-shell pt-8 pb-6 md:pt-12">
        <p className="section-index">
          <span>01 /</span> {settings?.about_index || "About the Studio"}
        </p>
        <h1 className="hero-title max-w-[16ch]">
          {settings?.about_title || "Precision at every stage."}
        </h1>
        {settings?.about_since_label && (
          <p className="mt-4 text-sm font-medium text-[#ff9297]">
            {settings.about_since_label}
          </p>
        )}

        <div className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#252627]">
            {settings?.about_image_url && (
              <StudioImage
                src={settings.about_image_url}
                alt={settings.about_image_alt || settings.about_title}
                className="size-full object-cover"
                eager
              />
            )}
          </div>
          <div className="rounded-xl bg-[#222426] p-6 sm:p-8">
            <h2 className="text-2xl leading-tight font-medium tracking-[-0.04em] sm:text-3xl">
              {settings?.about_heading || "Craftsmanship built around your vehicle."}
            </h2>
            {settings?.about_description && (
              <p className="mt-4 text-sm leading-7 text-stone-300">
                {settings.about_description}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/services" className="studio-button">
                Explore services <Arrow className="size-4" />
              </Link>
              <Link href="/contact" className="studio-button studio-button-light">
                Book consultation
              </Link>
            </div>
          </div>
        </div>

        {stats.length > 0 && (
          <dl className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
            {stats.map((stat, index) => (
              <div
                key={stat.id}
                className={`flex min-w-0 flex-col rounded-lg p-4 sm:p-5 ${
                  stat.is_highlighted
                    ? "bg-[#bc1520] text-white"
                    : "bg-[#eeece8] text-[#222326]"
                }`}
              >
                <dt className="order-last mt-1 text-sm">{stat.label}</dt>
                <dd>
                  <span className="block text-xs tracking-wide" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-2 block text-[clamp(1.65rem,3.5vw,2.75rem)] leading-none tracking-[-0.06em]">
                    <StatCounter value={stat.value} />
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        )}

        {processSteps.length > 0 && (
          <div className="mt-14">
            <p className="section-index">
              <span>02 /</span> Our Process
            </p>
            <h2 className="display-title mt-3">How every vehicle is treated.</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {processSteps.map((step) => (
                <article
                  key={step.id}
                  className="rounded-xl bg-[#eeece8] p-6 text-[#222326]"
                >
                  <div className="flex items-center justify-between text-[#a81525]">
                    <span className="text-xs font-semibold">{step.number}</span>
                    <ProcessIcon name={step.icon_name} />
                  </div>
                  <h3 className="mt-4 text-2xl tracking-[-0.04em]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-neutral-700">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {(address || hours || settings?.whatsapp_number || settings?.contact_phone) && (
          <div className="mt-14 rounded-xl border border-white/10 bg-[#222426] p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-center">
              <div className="space-y-3">
                <p className="section-index">
                  <span>03 /</span> Studio Address
                </p>
                <h2 className="text-2xl font-medium tracking-[-0.04em] text-white sm:text-3xl">
                  Visit {businessName}
                </h2>
                {address && (
                  <p className="flex items-start gap-2.5 text-sm leading-6 text-stone-200">
                    <MapPin className="mt-1 size-4 shrink-0 text-[#ff9297]" />
                    <span>{address}</span>
                  </p>
                )}
                {hours && (
                  <p className="flex items-start gap-2.5 text-sm leading-6 text-stone-300">
                    <Clock className="mt-1 size-4 shrink-0 text-[#ff9297]" />
                    <span>{hours}</span>
                  </p>
                )}
              </div>

              <div className="space-y-2.5 rounded-xl bg-[#151618] p-5 text-sm text-stone-200">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 font-medium text-[#ff9297] hover:text-white"
                  >
                    <MessageCircle className="size-4 shrink-0" />
                    <span>
                      {formatPhoneDisplay(settings?.whatsapp_number)} (WhatsApp)
                    </span>
                  </a>
                )}
                {settings?.contact_phone && (
                  <a
                    href={buildTelHref(settings.contact_phone) ?? `tel:${settings.contact_phone}`}
                    className="flex items-center gap-2.5 hover:text-white"
                  >
                    <Phone className="size-4 shrink-0 text-[#ff9297]" />
                    <span>{formatPhoneDisplay(settings.contact_phone) || settings.contact_phone}</span>
                  </a>
                )}
                {settings?.contact_email && (
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="flex items-center gap-2.5 hover:text-white"
                  >
                    <Mail className="size-4 shrink-0 text-[#ff9297]" />
                    <span className="truncate">{settings.contact_email}</span>
                  </a>
                )}
                <div className="flex flex-wrap gap-2.5 pt-2">
                  {settings?.google_maps_url && (
                    <a
                      href={settings.google_maps_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/15 px-3.5 text-xs font-semibold text-white hover:border-[#bc1520] hover:bg-[#bc1520]"
                    >
                      Open in Google Maps <Arrow className="size-3.5" />
                    </a>
                  )}
                  <Link
                    href="/contact"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#bc1520] px-3.5 text-xs font-semibold text-white hover:bg-[#9f1420]"
                  >
                    Book a consultation <Arrow className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
