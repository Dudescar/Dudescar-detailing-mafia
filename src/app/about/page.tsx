import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/cms";
import { PublicShell } from "@/components/studio/PublicShell";
import { StatCounter } from "@/components/studio/StatCounter";
import { Arrow, ProcessIcon } from "@/components/studio/StudioIcons";
import { StudioImage } from "@/components/studio/StudioMedia";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "About the Studio",
  description:
    "Learn about our certified detailing technicians, process, and studio craftsmanship.",
};

export default async function AboutPage() {
  const site = await getPublicSiteData();
  const { settings, stats, processSteps } = site;

  return (
    <PublicShell site={site}>
      <section className="studio-shell pt-8 pb-6 md:pt-12">
        <p className="section-index">
          <span>01 /</span> {settings?.about_index || "About the Studio"}
        </p>
        <h1 className="hero-title max-w-[16ch]">
          {settings?.about_title || "Precision at every stage."}
        </h1>
        {settings?.about_since_label && (
          <p className="mt-4 text-sm font-medium text-[#ff9297]">
            {settings.about_since_label}
          </p>
        )}

        <div className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#252627]">
            {settings?.about_image_url && (
              <StudioImage
                src={settings.about_image_url}
                alt={settings.about_image_alt || settings.about_title}
                className="size-full object-cover"
                eager
              />
            )}
          </div>
          <div className="rounded-xl bg-[#222426] p-6 sm:p-8">
            <h2 className="text-2xl leading-tight font-medium tracking-[-0.04em] sm:text-3xl">
              {settings?.about_heading || "Craftsmanship built around your vehicle."}
            </h2>
            {settings?.about_description && (
              <p className="mt-4 text-sm leading-7 text-stone-300">
                {settings.about_description}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/services" className="studio-button">
                Explore services <Arrow className="size-4" />
              </Link>
              <Link href="/contact" className="studio-button studio-button-light">
                Book consultation
              </Link>
            </div>
          </div>
        </div>

        {stats.length > 0 && (
          <dl className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
            {stats.map((stat, index) => (
              <div
                key={stat.id}
                className={`flex min-w-0 flex-col rounded-lg p-4 sm:p-5 ${
                  stat.is_highlighted
                    ? "bg-[#bc1520] text-white"
                    : "bg-[#eeece8] text-[#222326]"
                }`}
              >
                <dt className="order-last mt-1 text-sm">{stat.label}</dt>
                <dd>
                  <span className="block text-xs tracking-wide" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-2 block text-[clamp(1.65rem,3.5vw,2.75rem)] leading-none tracking-[-0.06em]">
                    <StatCounter value={stat.value} />
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        )}

        {processSteps.length > 0 && (
          <div className="mt-14">
            <p className="section-index">
              <span>02 /</span> Our Process
            </p>
            <h2 className="display-title mt-3">How every vehicle is treated.</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {processSteps.map((step) => (
                <article
                  key={step.id}
                  className="rounded-xl bg-[#eeece8] p-6 text-[#222326]"
                >
                  <div className="flex items-center justify-between text-[#a81525]">
                    <span className="text-xs font-semibold">{step.number}</span>
                    <ProcessIcon name={step.icon_name} />
                  </div>
                  <h3 className="mt-4 text-2xl tracking-[-0.04em]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-neutral-700">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
