import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/cms";
import { PublicShell } from "@/components/studio/PublicShell";
import { TestimonialsSection } from "@/components/studio/TestimonialsSection";
import { Arrow } from "@/components/studio/StudioIcons";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Customer Feedback",
  description: "Verified feedback and reviews from our detailing clients.",
};

export default async function TestimonialsPage() {
  const site = await getPublicSiteData();

  return (
    <PublicShell site={site}>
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
          />
        )}
      </div>
    </PublicShell>
  );
}
