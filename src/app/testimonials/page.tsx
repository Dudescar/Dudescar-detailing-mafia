import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/cms";
import { getCentralBusinessInfo } from "@/lib/business-info";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo-schema";
import { JsonLd } from "@/components/studio/JsonLd";
import { PublicShell } from "@/components/studio/PublicShell";
import { TestimonialsSection } from "@/components/studio/TestimonialsSection";
import { Arrow } from "@/components/studio/StudioIcons";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { settings, hero } = await getPublicSiteData();
  const info = getCentralBusinessInfo(settings);
  const title = "Customer Feedback";
  const description =
    settings?.testimonials_description ||
    `Read customer feedback and detailing reviews for ${info.businessName} in ${info.shortLocation}.`;
  const ogImage =
    hero?.desktop_image_url || settings?.about_image_url || "/studio-car.png";

  return {
    title,
    description,
    alternates: { canonical: "/testimonials" },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: "/testimonials",
      title: `${title} | ${info.businessName}`,
      description,
      images: [{ url: ogImage, alt: `Customer feedback at ${info.businessName}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${info.businessName}`,
      description,
      images: [ogImage],
    },
  };
}

export default async function TestimonialsPage() {
  const site = await getPublicSiteData();

  return (
    <PublicShell site={site}>
      <JsonLd
        data={[
          buildWebPageSchema({
            path: "/testimonials",
            title: "Customer Feedback | Dudes Car Detailing Mafia",
            description:
              "Customer feedback and car detailing reviews from Idukki and Kerala.",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Testimonials", path: "/testimonials" },
          ]),
        ]}
      />
      <div className="pt-4">
        {site.testimonials.length === 0 ? (
          <section className="studio-shell py-16">
            <div className="rounded-xl border border-white/10 bg-[#222326] p-8">
              <h1 className="display-title">Customer Feedback</h1>
              <p className="mt-3 text-sm text-stone-300">
                No approved customer reviews published yet.
              </p>
              <Link href="/contact" className="studio-button mt-6">
                Book a consultation <Arrow className="size-4" />
              </Link>
            </div>
          </section>
        ) : (
          <TestimonialsSection
            indexLabel={site.settings?.testimonials_index || "01 / Client Voices"}
            title={
              site.settings?.testimonials_title || "Trusted by car enthusiasts."
            }
            description={
              site.settings?.testimonials_description ||
              "Verified feedback from vehicle owners who trust our studio."
            }
            testimonials={site.testimonials}
            showViewAll={false}
            swipeOnMobile={false}
            asH1
          />
        )}
      </div>
    </PublicShell>
  );
}
