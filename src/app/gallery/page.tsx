import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/cms";
import { PublicShell } from "@/components/studio/PublicShell";
import { GalleryGrid } from "@/components/studio/GalleryGrid";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Studio Gallery",
  description:
    "Browse completed paint protection film, ceramic coating, and detailing work from our studio.",
};

export default async function GalleryPage() {
  const site = await getPublicSiteData();

  return (
    <PublicShell site={site}>
      <section className="studio-shell pt-8 pb-8 md:pt-12">
        <div className="section-heading">
          <div>
            <p className="section-index">
              <span>01 /</span> {site.settings?.gallery_index || "Gallery"}
            </p>
            <h1 className="hero-title mt-3">
              {site.settings?.gallery_title || "Inside the studio."}
            </h1>
          </div>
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
