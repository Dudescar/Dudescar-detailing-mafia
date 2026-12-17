import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { getPublicSiteData } from "@/lib/cms";
import { buildWhatsAppUrl, formatPhoneDisplay } from "@/lib/whatsapp";
import { buildTelHref, getCentralBusinessInfo } from "@/lib/business-info";
import {
  buildBreadcrumbSchema,
  buildLocalBusinessSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";
import { JsonLd } from "@/components/studio/JsonLd";
import { PageHeroBanner } from "@/components/studio/PageHeroBanner";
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
    <PublicShell site={site} flushFooter>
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
      <PageHeroBanner imageUrl={settings?.contact_banner_url} title="Contact Us" />
      <section className="w-full overflow-x-clip bg-[#000000] py-10 sm:py-14">
        <div className="studio-shell">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className="space-y-6 lg:sticky lg:top-8 lg:col-span-5">
              <ScrollReveal direction="left" delay={0}>
                <p className="section-index">Book &amp; Contact</p>
                {settings?.contact_banner_url?.trim() ? (
                  <h2 className="hero-title mt-3 text-white">
                    Reserve your studio bay.
                  </h2>
                ) : (
                  <h1 className="hero-title mt-3 text-white">
                    Reserve your studio bay.
                  </h1>
                )}
              </ScrollReveal>

              <ScrollReveal delay={0.1}>
                <p className="max-w-[46ch] text-sm leading-6 text-stone-300 sm:text-base">
                  Tell us about your car and the protection or detailing treatments you are
                  interested in. Once submitted, your enquiry is saved and ready to share
                  directly via WhatsApp.
                </p>
              </ScrollReveal>

              <ScrollReveal variant="card" delay={0.15}>
                <aside className="space-y-5 rounded-2xl bg-[#101113] p-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#ff9297]">
                      Studio Information
                    </p>
                    <h2 className="mt-1.5 text-xl font-medium text-white">
                      {businessName}
                    </h2>
                  </div>

                  <div className="space-y-4 text-sm text-stone-300">
                    {address && (
                      <div className="flex items-start gap-3.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#bc1520]/15 text-[#ff9297]">
                          <MapPin className="size-4" />
                        </span>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                            Address
                          </p>
                          <p className="mt-0.5 leading-6 text-white">{address}</p>
                        </div>
                      </div>
                    )}

                    {hours && (
                      <div className="flex items-start gap-3.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#bc1520]/15 text-[#ff9297]">
                          <Clock className="size-4" />
                        </span>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                            Working Hours
                          </p>
                          <p className="mt-0.5 text-white">{hours}</p>
                        </div>
                      </div>
                    )}

                    {settings?.contact_phone && (
                      <div className="flex items-start gap-3.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#bc1520]/15 text-[#ff9297]">
                          <Phone className="size-4" />
                        </span>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                            Phone
                          </p>
                          <a
                            href={
                              buildTelHref(settings.contact_phone) ??
                              `tel:${settings.contact_phone}`
                            }
                            className="mt-0.5 block font-medium text-white hover:text-[#ff9297]"
                          >
                            {formatPhoneDisplay(settings.contact_phone) ||
                              settings.contact_phone}
                          </a>
                        </div>
                      </div>
                    )}

                    {settings?.contact_email && (
                      <div className="flex items-start gap-3.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#bc1520]/15 text-[#ff9297]">
                          <Mail className="size-4" />
                        </span>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                            Email
                          </p>
                          <a
                            href={`mailto:${settings.contact_email}`}
                            className="mt-0.5 block break-all font-medium text-white hover:text-[#ff9297]"
                          >
                            {settings.contact_email}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>

                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-semibold text-[#0b1f12] transition-opacity hover:opacity-90"
                    >
                      <MessageCircle className="size-4 fill-current" />
                      Chat directly on WhatsApp
                    </a>
                  )}
                </aside>
              </ScrollReveal>
            </div>

            <div className="lg:col-span-7">
              <ScrollReveal variant="card" delay={0.12}>
                <EnquiryForm
                  services={services}
                  initialServiceSlug={params.service}
                />
              </ScrollReveal>
            </div>
          </div>

          {mapsEmbedUrl && (
            <ScrollReveal variant="card" delay={0.12}>
              <div className="mt-10 h-[300px] w-full overflow-hidden rounded-2xl bg-[#101113] sm:h-[380px] lg:h-[420px]">
                <iframe
                  src={mapsEmbedUrl}
                  title={`${businessName} Google Maps location`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="size-full border-0"
                  allowFullScreen
                />
              </div>
            </ScrollReveal>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
