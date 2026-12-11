import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/cms";
import { PublicShell } from "@/components/studio/PublicShell";
import { ServicesGridCards } from "@/components/studio/ServicesGridCards";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Detailing Services",
  description:
    "Explore our complete range of automotive protection, coatings, films, and detailing treatments.",
};

export default async function ServicesPage() {
  const site = await getPublicSiteData();
  const { settings, services } = site;

  return (
    <PublicShell site={site}>
      <section className="studio-shell pt-8 pb-8 md:pt-12">
        <div className="section-heading">
          <div>
            <p className="section-index">
              <span>01 /</span> {settings?.services_index || "Services"}
            </p>
            <h1 className="hero-title mt-3">
              {settings?.services_title || "Care in every detail."}
            </h1>
          </div>
          {settings?.services_description && (
            <p className="max-w-[38ch] text-sm leading-6 text-stone-300">
              {settings.services_description}
            </p>
          )}
        </div>

        <ServicesGridCards services={services} />
      </section>
    </PublicShell>
  );
}
