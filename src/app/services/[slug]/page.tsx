import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicSiteData, getServiceDetailBySlug } from "@/lib/cms";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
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
  const { service } = await getServiceDetailBySlug(slug);

  if (!service) {
    return { title: "Service Not Found" };
  }

  return {
    title: service.seo_title || service.title,
    description:
      service.seo_description || service.description || service.full_description,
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

  const businessName =
    site.settings?.business_name ||
    site.settings?.studio_name ||
    "Dudes Car Detailing Mafia";
  const whatsappUrl = buildWhatsAppUrl(
    site.settings?.whatsapp_number,
    `Hello ${businessName}, I would like to enquire about ${service.title}.`
  );

  return (
    <PublicShell site={site}>
      <ServiceDetailContent
        service={service}
        features={features}
        gallery={gallery}
        whatsappUrl={whatsappUrl}
      />
    </PublicShell>
  );
}
