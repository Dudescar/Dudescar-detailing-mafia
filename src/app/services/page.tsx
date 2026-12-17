import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/cms";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getCentralBusinessInfo } from "@/lib/business-info";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo-schema";
import { JsonLd } from "@/components/studio/JsonLd";
import { PageHeroBanner } from "@/components/studio/PageHeroBanner";
import { PublicShell } from "@/components/studio/PublicShell";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { ServicesGridCards } from "@/components/studio/ServicesGridCards";
import { VisitStudioSection } from "@/components/studio/VisitStudioSection";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { settings, hero } = await getPublicSiteData();
  const info = getCentralBusinessInfo(settings);
  const title = `Car & Bike Detailing Services in ${info.shortLocation}`;
  const description =
    settings?.services_description ||
    `Explore Paint Protection Film (PPF), Ceramic Coating, Graphene Coating, Sunfilm Tinting, and Underbody Protection at ${info.businessName}, ${info.fullAddress}.`;
  const ogImage =
    hero?.desktop_image_url || settings?.about_image_url || "/studio-car.png";

  return {
    title,
    description,
    alternates: {
      canonical: "/services",
      languages: {
        "en-IN": "/services",
        "ml-IN": "/ml/services",
        "x-default": "/services",
      },
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: "/services",
      title: `${title} | ${info.businessName}`,
      description,
      images: [{ url: ogImage, alt: `${info.businessName} Services` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${info.businessName}`,
      description,
      images: [ogImage],
    },
  };
}

export default async function ServicesPage() {
  const site = await getPublicSiteData();
  const { settings, services } = site;
  const info = getCentralBusinessInfo(settings);
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    `Hello ${info.businessName}, I would like to book a detailing consultation.`
  );

  return (
    <PublicShell site={site} flushFooter={Boolean(settings)}>
      <JsonLd
        data={[
          buildWebPageSchema({
            path: "/services",
            title: "Car & Bike Detailing Services | Dudes Car Detailing Mafia",
            description:
              "Explore Paint Protection Film (PPF), Ceramic Coating, Graphene Coating, and Underbody Protection in Rajakkad, Idukki, Kerala.",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
          ]),
        ]}
      />
      <PageHeroBanner imageUrl={settings?.services_banner_url} title="Services" />
      <section className="studio-shell overflow-x-clip pt-8 pb-8 md:pt-12">
        <div className="section-heading">
          <ScrollReveal direction="left">
            <div>
              <p className="section-index">
                {(settings?.services_index || "Services").replace(/^\d+\s*\/\s*/, "")}
              </p>
              {settings?.services_banner_url?.trim() ? (
                <h2 className="hero-title mt-3">
                  {settings?.services_title || "Care in every detail."}
                </h2>
              ) : (
                <h1 className="hero-title mt-3">
                  {settings?.services_title || "Care in every detail."}
                </h1>
              )}
            </div>
          </ScrollReveal>
          {settings?.services_description && (
            <ScrollReveal delay={0.1}>
              <p className="max-w-[38ch] text-sm leading-6 text-stone-300">
                {settings.services_description}
              </p>
            </ScrollReveal>
          )}
        </div>

        <ServicesGridCards services={services} />
      </section>

      {settings && (
        <VisitStudioSection
          settings={settings}
          whatsappUrl={whatsappUrl}
          surface="black"
        />
      )}
    </PublicShell>
  );
}
