import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicSiteData, getServiceDetailBySlug } from "@/lib/cms";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getCentralBusinessInfo } from "@/lib/business-info";
import {
  buildBreadcrumbSchema,
  buildLocalBusinessSchema,
  buildServiceSchema,
  buildWebPageSchema,
  getMalayalamServiceSeo,
} from "@/lib/seo-schema";
import { JsonLd } from "@/components/studio/JsonLd";
import { PublicShell } from "@/components/studio/PublicShell";
import { ServiceDetailContent } from "@/components/studio/ServiceDetailContent";

export const revalidate = 3600;

export async function generateStaticParams() {
  const { services } = await getPublicSiteData();
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { site, service } = await getServiceDetailBySlug(slug);

  if (!service) {
    return {
      title: "Service Not Found",
      robots: { index: false, follow: false },
    };
  }

  const info = getCentralBusinessInfo(site.settings);
  const mlSeo = getMalayalamServiceSeo(
    service.slug,
    service.title,
    service.description || service.full_description
  );
  const ogImage = service.image_url || "/studio-car.png";
  const mlPath = `/ml/services/${service.slug}`;
  const enPath = `/services/${service.slug}`;

  return {
    title: mlSeo.title,
    description: mlSeo.description,
    alternates: {
      canonical: mlPath,
      languages: {
        "en-IN": enPath,
        "ml-IN": mlPath,
        "x-default": enPath,
      },
    },
    openGraph: {
      type: "website",
      locale: "ml_IN",
      url: mlPath,
      title: `${mlSeo.title} | ${info.businessName}`,
      description: mlSeo.description,
      images: [{ url: ogImage, alt: mlSeo.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${mlSeo.title} | ${info.businessName}`,
      description: mlSeo.description,
      images: [ogImage],
    },
  };
}

export default async function MalayalamServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { site, service, features, gallery } = await getServiceDetailBySlug(slug);

  if (!service) {
    notFound();
  }

  const info = getCentralBusinessInfo(site.settings);
  const mlSeo = getMalayalamServiceSeo(
    service.slug,
    service.title,
    service.description || service.full_description
  );
  const whatsappUrl = buildWhatsAppUrl(
    site.settings?.whatsapp_number,
    `Hello ${info.businessName}, I would like to enquire about ${service.title}.`
  );
  const mlPath = `/ml/services/${service.slug}`;

  return (
    <PublicShell site={site} initialLanguage="ml" flushFooter={Boolean(site.settings)}>
      <JsonLd
        data={[
          buildLocalBusinessSchema(site),
          buildServiceSchema(service, site, {
            title: mlSeo.title,
            description: mlSeo.description,
            path: mlPath,
          }),
          buildWebPageSchema({
            path: mlPath,
            title: mlSeo.title,
            description: mlSeo.description,
            inLanguage: "ml-IN",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "സേവനങ്ങൾ", path: "/ml/services" },
            { name: mlSeo.title, path: mlPath },
          ]),
        ]}
      />
      <ServiceDetailContent
        service={service}
        settings={site.settings}
        features={features}
        gallery={gallery}
        whatsappUrl={whatsappUrl}
      />
    </PublicShell>
  );
}
