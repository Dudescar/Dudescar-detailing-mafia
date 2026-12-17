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
  const title =
    service.seo_title?.trim() ||
    `${service.title} in ${info.district}, ${info.state}`;
  const description =
    service.seo_description?.trim() ||
    `${service.description || service.full_description} Available at ${info.businessName}, ${info.shortLocation}.`;
  const ogImage = service.image_url || "/studio-car.png";
  const canonicalPath = `/services/${service.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: {
        "en-IN": canonicalPath,
        "ml-IN": `/ml/services/${service.slug}`,
        "x-default": canonicalPath,
      },
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: canonicalPath,
      title: `${title} | ${info.businessName}`,
      description,
      images: [{ url: ogImage, alt: service.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${info.businessName}`,
      description,
      images: [ogImage],
    },
  };
}

export default async function ServiceDetailPage({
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
  const businessName = info.businessName;
  const whatsappUrl = buildWhatsAppUrl(
    site.settings?.whatsapp_number,
    `Hello ${businessName}, I would like to enquire about ${service.title}.`
  );

  return (
    <PublicShell site={site} flushFooter={Boolean(site.settings)}>
      <JsonLd
        data={[
          buildLocalBusinessSchema(site),
          buildServiceSchema(service, site),
          buildWebPageSchema({
            path: `/services/${service.slug}`,
            title: service.seo_title || `${service.title} | ${businessName}`,
            description:
              service.seo_description ||
              service.description ||
              service.full_description,
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: service.title, path: `/services/${service.slug}` },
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
