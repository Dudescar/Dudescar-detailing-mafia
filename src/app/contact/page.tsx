import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock, MessageCircle, ExternalLink } from "lucide-react";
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
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { EnquiryForm } from "@/components/studio/EnquiryForm";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { settings, hero } = await getPublicSiteData();
  const info = getCentralBusinessInfo(settings);
  const title = "Book a Detailing Consultation";
  const description = `Book car or bike detailing at ${info.businessName}, ${info.fullAddress}. Select PPF, ceramic coating, or graphene coating and connect directly on WhatsApp.`;
  const ogImage =
    settings?.contact_image_url || hero?.desktop_image_url || "/studio-car.png";

  return {
    title,
    description,
    alternates: { canonical: "/contact" },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: "/contact",
      title: `${title} | ${info.businessName}`,
      description,
      images: [{ url: ogImage, alt: `Book a consultation at ${info.businessName}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${info.businessName}`,
      description,
      images: [ogImage],
    },
  };
}

function buildGoogleMapsEmbedUrl(
  mapsUrl?: string | null,
  address?: string | null,
  businessName?: string
): string | null {
  const rawUrl = mapsUrl?.trim() ?? "";
  if (rawUrl) {
    // Extract coordinates (@lat,lng) or ?q= query from full Google Maps URLs
    const coordMatch = rawUrl.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if (coordMatch) {
      return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&z=15&output=embed`;
    }
    try {
      const parsed = new URL(rawUrl);
      const q = parsed.searchParams.get("q") || parsed.searchParams.get("query");
      if (q) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
      }
    } catch {
      // Ignore malformed URLs and fall back to address
    }
  }

  const query = address?.trim() || businessName?.trim();
  if (!query) return null;
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const site = await getPublicSiteData();
  const params = await searchParams;
  const { settings, services } = site;

  const info = getCentralBusinessInfo(settings);
  const businessName = info.businessName;
  const address = info.fullAddress;
  const hours = info.openingHours;
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    `Hello ${businessName}, I would like to book a detailing consultation.`
  );
  const mapsEmbedUrl = buildGoogleMapsEmbedUrl(
    settings?.google_maps_url,
    address,
    businessName
  );
  const mapsLink =
    settings?.google_maps_url?.trim() ||
    (address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
      : null);

  return (
    <PublicShell site={site}>
      <JsonLd
        data={[
          buildLocalBusinessSchema(site),
          buildWebPageSchema({
            path: "/contact",
            title: `Book a Detailing Consultation | ${businessName}`,
            description:
              "Book car or bike detailing in Rajakkad (NR City), Idukki, Kerala.",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
        ]}
      />
      <section className="studio-shell overflow-x-clip pt-8 pb-8 md:pt-12">
        <ScrollReveal direction="left" delay={0}>
          <p className="section-index">Book &amp; Contact</p>
        </ScrollReveal>
        <ScrollReveal direction="left" delay={0.08}>
          <h1 className="hero-title mt-3">
            Reserve your studio bay.
          </h1>
        </ScrollReveal>
        <ScrollReveal delay={0.16}>
          <p className="mt-4 max-w-[54ch] text-base leading-6 text-stone-300">
            Tell us about your car and the protection or detailing treatments you are
            interested in. Once submitted, your enquiry is saved and ready to share
            directly via WhatsApp.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.45fr] lg:items-start">
          <ScrollReveal variant="card" delay={0.1} className="order-2 lg:order-1">
            <aside className="space-y-5 rounded-2xl bg-[#1e1f21] p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-medium text-white">{businessName}</h2>
              <div className="mt-4 space-y-3.5 text-sm text-stone-300">
                {address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-[#ff9297]" />
                    <p className="leading-6">{address}</p>
                  </div>
                )}

                {hours && (
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 size-4 shrink-0 text-[#ff9297]" />
                    <p>{hours}</p>
                  </div>
                )}

                {whatsappUrl && (
                  <div className="flex items-start gap-3">
                    <MessageCircle className="mt-0.5 size-4 shrink-0 text-[#25D366]" />
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-white hover:text-[#ff9297]"
                    >
                      {formatPhoneDisplay(settings?.whatsapp_number)} (WhatsApp)
                    </a>
                  </div>
                )}

                {settings?.contact_phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 size-4 shrink-0 text-[#ff9297]" />
                    <a
                      href={buildTelHref(settings.contact_phone) ?? `tel:${settings.contact_phone}`}
                      className="hover:text-white"
                    >
                      {formatPhoneDisplay(settings.contact_phone) || settings.contact_phone}
                    </a>
                  </div>
                )}

                {settings?.contact_email && (
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 size-4 shrink-0 text-[#ff9297]" />
                    <a
                      href={`mailto:${settings.contact_email}`}
                      className="break-all hover:text-white"
                    >
                      {settings.contact_email}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {mapsEmbedUrl && (
              <div className="space-y-2.5 pt-1">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-[#151618]">
                  <iframe
                    src={mapsEmbedUrl}
                    title={`${businessName} Google Maps location`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="size-full border-0"
                    allowFullScreen
                  />
                </div>
                {mapsLink && (
                  <a
                    href={mapsLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#151618] px-4 text-xs font-semibold text-white transition-colors hover:border-[#bc1520] hover:bg-[#bc1520] sm:text-sm"
                  >
                    <MapPin className="size-4 text-[#ff9297]" />
                    Open Location in Google Maps
                    <ExternalLink className="size-3.5" />
                  </a>
                )}
              </div>
            )}

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 text-sm font-semibold text-[#0b1f12] transition-opacity hover:opacity-90"
              >
                <MessageCircle className="size-4 fill-current" />
                Chat directly on WhatsApp
              </a>
            )}
            </aside>
          </ScrollReveal>

          <ScrollReveal variant="card" delay={0.18} className="order-1 lg:order-2">
            <EnquiryForm
              services={services}
              initialServiceSlug={params.service}
            />
          </ScrollReveal>
        </div>
      </section>
    </PublicShell>
  );
}
