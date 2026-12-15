import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/business-info";
import { getPublicSiteData } from "@/lib/cms";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings, hero, services } = await getPublicSiteData();

  const siteUpdated =
    settings?.updated_at || hero?.updated_at
      ? new Date(settings?.updated_at || hero?.updated_at || Date.now())
      : new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/services`,
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/ml/services`,
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/gallery`,
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/testimonials`,
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.85,
    },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = services.flatMap((service) => [
    {
      url: `${SITE_URL}/services/${service.slug}`,
      lastModified: service.updated_at ? new Date(service.updated_at) : siteUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/ml/services/${service.slug}`,
      lastModified: service.updated_at ? new Date(service.updated_at) : siteUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    },
  ]);

  return [...staticRoutes, ...serviceRoutes];
}
