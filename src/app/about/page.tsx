import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/cms";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getCentralBusinessInfo } from "@/lib/business-info";
import {
  buildBreadcrumbSchema,
  buildLocalBusinessSchema,
  buildWebPageSchema,
} from "@/lib/seo-schema";
import { BrandsMarquee } from "@/components/studio/BrandsMarquee";
import { JsonLd } from "@/components/studio/JsonLd";
import { PageHeroBanner } from "@/components/studio/PageHeroBanner";
import { PublicShell } from "@/components/studio/PublicShell";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { StudioImage } from "@/components/studio/StudioMedia";
import { VisitStudioSection } from "@/components/studio/VisitStudioSection";
import { WhyChooseUsSection } from "@/components/studio/WhyChooseUsSection";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { settings, hero } = await getPublicSiteData();
  const info = getCentralBusinessInfo(settings);
  const title = "About the Studio";
  const description = `Learn about ${info.businessName} in ${info.fullAddress} — our detailing process, paint protection expertise, and studio standards.`;
  const ogImage =
    settings?.about_image_url || hero?.desktop_image_url || "/detailing-process.png";

  return {
    title,
    description,
    alternates: { canonical: "/about" },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: "/about",
      title: `${title} | ${info.businessName}`,
      description,
      images: [{ url: ogImage, alt: `${info.businessName} studio` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${info.businessName}`,
      description,
      images: [ogImage],
    },
  };
}

export default async function AboutPage() {
  const site = await getPublicSiteData();
  const { settings, brands, whyChooseUs } = site;

  const info = getCentralBusinessInfo(settings);
  const businessName = info.businessName;
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    `Hello ${businessName}, I would like to book a detailing consultation.`
  );

  return (
    <PublicShell site={site} flushFooter={Boolean(settings)}>
      <JsonLd
        data={[
          buildLocalBusinessSchema(site),
          buildWebPageSchema({
            path: "/about",
            title: `About the Studio | ${businessName}`,
            description:
              "Learn about Dudes Car Detailing Mafia in Rajakkad (NR City), Idukki, Kerala.",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <PageHeroBanner imageUrl={settings?.about_banner_url} title="About Us" />
      <section
        id="about-us"
        className="w-full overflow-x-clip bg-[#000000] py-10 text-white sm:py-14"
        aria-labelledby="about-title"
      >
        <div className="studio-shell">
          <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-10">
            <ScrollReveal variant="card" delay={0.05}>
              <div className="aspect-[1.45] overflow-hidden rounded-xl bg-[#141517]">
                <StudioImage
                  src={settings?.about_image_url || "/detailing-process.png"}
                  alt={
                    settings?.about_image_alt ||
                    settings?.about_title ||
                    "About our detailing studio"
                  }
                  className="size-full object-cover object-[center_42%]"
                  eager
                />
              </div>
            </ScrollReveal>

            <div>
              <ScrollReveal direction="left" delay={0}>
                <p className="section-index">
                  {(settings?.about_index || "About Us").replace(/^\d+\s*\/\s*/, "")}
                </p>
                {settings?.about_banner_url?.trim() ? (
                  <h2
                    id="about-title"
                    className="display-title mt-3 text-white"
                  >
                    {settings?.about_heading ||
                      settings?.about_title ||
                      "Good finishes come from careful work."}
                  </h2>
                ) : (
                  <h1
                    id="about-title"
                    className="display-title mt-3 text-white"
                  >
                    {settings?.about_heading ||
                      settings?.about_title ||
                      "Good finishes come from careful work."}
                  </h1>
                )}
              </ScrollReveal>
              {settings?.about_description && (
                <ScrollReveal delay={0.14}>
                  <p className="mt-4 max-w-[54ch] text-sm leading-6 text-stone-300 sm:text-base sm:leading-7">
                    {settings.about_description}
                  </p>
                </ScrollReveal>
              )}
              <ScrollReveal delay={0.22}>
                <Link
                  href="/services"
                  className="studio-button mt-6 inline-flex"
                >
                  Explore services
                </Link>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {brands.length > 0 && (
        <BrandsMarquee
          indexLabel={
            (settings?.brands_index || "All makes welcome").replace(/^\d+\s*\/\s*/, "")
          }
          title={settings?.brands_title || "We care for all brands."}
          description={
            settings?.brands_description ||
            "From daily drivers to rare performance cars, every vehicle gets the same attention."
          }
          brands={brands}
          surface="black"
        />
      )}

      <WhyChooseUsSection
        indexLabel={settings?.why_choose_index}
        title={settings?.why_choose_title}
        imageUrl={settings?.why_choose_image_url}
        imageAlt={settings?.why_choose_image_alt}
        items={whyChooseUs}
      />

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
