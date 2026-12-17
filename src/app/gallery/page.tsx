import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/cms";
import { getCentralBusinessInfo } from "@/lib/business-info";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo-schema";
import { JsonLd } from "@/components/studio/JsonLd";
import { PageHeroBanner } from "@/components/studio/PageHeroBanner";
import { PublicShell } from "@/components/studio/PublicShell";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { GalleryGrid } from "@/components/studio/GalleryGrid";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { settings, hero, gallery } = await getPublicSiteData();
  const info = getCentralBusinessInfo(settings);
  const title = "Studio Gallery";
  const description = `Browse completed paint protection film (PPF), ceramic coating, graphene coating, and car detailing work from ${info.businessName}, ${info.shortLocation}.`;
  const firstImage = gallery.find((g) => g.media_type !== "video")?.image_url;
  const ogImage =
    firstImage || hero?.desktop_image_url || settings?.about_image_url || "/studio-car.png";

  return {
    title,
    description,
    alternates: { canonical: "/gallery" },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: "/gallery",
      title: `${title} | ${info.businessName}`,
      description,
      images: [{ url: ogImage, alt: `${info.businessName} Studio Gallery` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${info.businessName}`,
      description,
      images: [ogImage],
    },
  };
}

export default async function GalleryPage() {
  const site = await getPublicSiteData();

  return (
    <PublicShell site={site}>
      <JsonLd
        data={[
          buildWebPageSchema({
            path: "/gallery",
            title: "Studio Gallery | Dudes Car Detailing Mafia",
            description:
              "Browse completed paint protection film, ceramic coating, and detailing work from our Rajakkad, Idukki studio.",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Gallery", path: "/gallery" },
          ]),
        ]}
      />
      <PageHeroBanner imageUrl={site.settings?.gallery_banner_url} title="Gallery" />
      <section className="studio-shell overflow-x-clip pt-8 pb-8 md:pt-12">
        <div className="section-heading">
          <ScrollReveal direction="left">
            <div>
              <p className="section-index">
                {(site.settings?.gallery_index || "Gallery").replace(/^\d+\s*\/\s*/, "")}
              </p>
              {site.settings?.gallery_banner_url?.trim() ? (
                <h2 className="hero-title mt-3">
                  {site.settings?.gallery_title || "Inside the studio."}
                </h2>
              ) : (
                <h1 className="hero-title mt-3">
                  {site.settings?.gallery_title || "Inside the studio."}
                </h1>
              )}
            </div>
          </ScrollReveal>
        </div>

        <GalleryGrid
          items={site.gallery}
          categories={site.categories}
          services={site.services}
        />
      </section>
    </PublicShell>
  );
}
