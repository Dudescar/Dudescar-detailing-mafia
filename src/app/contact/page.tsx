import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { getPublicSiteData } from "@/lib/cms";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { PublicShell } from "@/components/studio/PublicShell";
import { EnquiryForm } from "@/components/studio/EnquiryForm";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Book a Detailing Consultation",
  description:
    "Select your vehicle and detailing services, submit a booking enquiry, and connect directly on WhatsApp.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const site = await getPublicSiteData();
  const params = await searchParams;
  const { settings, services } = site;

  const businessName =
    settings?.business_name ||
    settings?.studio_name ||
    "Dudes Car Detailing Mafia";
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    `Hello ${businessName}, I would like to book a detailing consultation.`
  );

  return (
    <PublicShell site={site}>
      <section className="studio-shell pt-8 pb-8 md:pt-12">
        <p className="section-index">
          <span>01 /</span> Book &amp; Contact
        </p>
        <h1 className="hero-title mt-3">
          Reserve your studio bay.
        </h1>
        <p className="mt-4 max-w-[54ch] text-base leading-6 text-stone-300">
          Tell us about your car and the protection or detailing treatments you are
          interested in. Once submitted, your enquiry is saved and ready to share
          directly via WhatsApp.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.45fr] lg:items-start">
          <aside className="order-2 space-y-4 rounded-2xl border border-white/10 bg-[#1e1f21] p-6 lg:order-1">
            <h2 className="text-lg font-medium text-white">{businessName}</h2>

            <div className="space-y-4 pt-2 text-sm text-stone-300">
              {(settings?.business_address || settings?.studio_location) && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[#ff9297]" />
                  <div>
                    <p>{settings?.business_address || settings?.studio_location}</p>
                    {settings?.google_maps_url && (
                      <a
                        href={settings.google_maps_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-block text-xs font-semibold text-[#ff9297] hover:underline"
                      >
                        Open in Google Maps
                      </a>
                    )}
                  </div>
                </div>
              )}

              {(settings?.opening_hours || settings?.studio_hours) && (
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-[#ff9297]" />
                  <p>{settings?.opening_hours || settings?.studio_hours}</p>
                </div>
              )}

              {settings?.contact_phone && (
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-[#ff9297]" />
                  <a
                    href={`tel:${settings.contact_phone}`}
                    className="hover:text-white"
                  >
                    {settings.contact_phone}
                  </a>
                </div>
              )}

              {settings?.contact_email && (
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-[#ff9297]" />
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="hover:text-white"
                  >
                    {settings.contact_email}
                  </a>
                </div>
              )}
            </div>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 text-sm font-semibold text-[#0b1f12] transition-opacity hover:opacity-90"
              >
                <MessageCircle className="size-4 fill-current" />
                Chat directly on WhatsApp
              </a>
            )}
          </aside>

          <div className="order-1 lg:order-2">
            <EnquiryForm
              services={services}
              initialServiceSlug={params.service}
            />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
