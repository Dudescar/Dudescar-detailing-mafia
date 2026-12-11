import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/cms";
import { PublicShell } from "@/components/studio/PublicShell";
import { Arrow } from "@/components/studio/StudioIcons";
import { StudioImage } from "@/components/studio/StudioMedia";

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

        {services.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#222326] p-10 text-sm text-stone-300">
            No active services are published right now.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service.id}
                href={`/services/${service.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl bg-[#222326] text-white transition-colors duration-200 hover:bg-[#bc1520]"
              >
                <div className="relative aspect-[1.25] overflow-hidden bg-[#29292c]">
                  <StudioImage
                    src={service.image_url}
                    alt={service.title}
                    className="size-full object-cover"
                  />
                  <span className="absolute top-3 left-3 grid size-9 place-items-center rounded-md bg-black/85 text-xs font-semibold">
                    {service.number}
                  </span>
                  {service.starting_price && (
                    <span className="absolute right-3 bottom-3 rounded-md bg-black/80 px-2.5 py-1 text-xs font-medium text-stone-100">
                      From {service.starting_price}
                    </span>
                  )}
                </div>

                <div className="flex grow flex-col p-5">
                  {service.tag && (
                    <span className="text-xs font-semibold tracking-wide text-[#ff9297] group-hover:text-white/95">
                      {service.tag}
                    </span>
                  )}
                  <h2 className="mt-1.5 text-2xl leading-tight tracking-[-0.04em] group-hover:text-white">
                    {service.title}
                  </h2>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-300 group-hover:text-white/90">
                    {service.description}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold text-[#ff9297] group-hover:text-white">
                    View details &amp; book <Arrow className="size-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </PublicShell>
  );
}
