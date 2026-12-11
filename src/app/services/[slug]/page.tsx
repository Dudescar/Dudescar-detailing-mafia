import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { getPublicSiteData, getServiceDetailBySlug } from "@/lib/cms";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { PublicShell } from "@/components/studio/PublicShell";
import { Arrow } from "@/components/studio/StudioIcons";
import { StudioImage } from "@/components/studio/StudioMedia";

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
      <section className="studio-shell pt-8 pb-8 md:pt-12">
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-stone-400">
          <Link href="/" className="hover:text-white">
            Home
          </Link>
          <span>/</span>
          <Link href="/services" className="hover:text-white">
            Services
          </Link>
          <span>/</span>
          <span className="text-[#ff9297]">{service.title}</span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div>
            <p className="section-index">
              <span>{service.number} /</span> {service.tag || "Treatment"}
            </p>
            <h1 className="hero-title mt-3">{service.title}</h1>
            <p className="mt-5 max-w-[54ch] text-base leading-7 text-stone-200">
              {service.full_description || service.description}
            </p>

            {service.starting_price && (
              <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#222426] px-4 py-2.5 text-sm">
                <span className="text-stone-400">Starting from</span>
                <span className="font-semibold text-white">
                  {service.starting_price}
                </span>
              </div>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`/contact?service=${encodeURIComponent(service.slug)}`}
                className="studio-button"
              >
                Book {service.title} <Arrow className="size-4" />
              </Link>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#25D366] px-4 text-sm font-semibold text-[#0b1f12] hover:opacity-90"
                >
                  <MessageCircle className="size-4 fill-current" />
                  Ask on WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="aspect-[1.3] overflow-hidden rounded-xl bg-[#222326]">
            <StudioImage
              src={service.image_url}
              alt={service.title}
              className="size-full object-cover"
              eager
            />
          </div>
        </div>

        {service.benefits && service.benefits.length > 0 && (
          <div className="mt-12 rounded-xl bg-[#eeece8] p-6 text-[#222326] sm:p-8">
            <p className="section-index light-index">
              <span>Key Benefits /</span> Why owners choose this
            </p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {service.benefits.map((benefit, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-lg bg-white/70 p-4 text-sm font-medium text-neutral-900"
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#a81525]" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {features.length > 0 && (
          <div className="mt-12">
            <p className="section-index">
              <span>Specifications /</span> Included Features
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feat, idx) => (
                <article
                  key={feat.id}
                  className="rounded-xl border border-white/10 bg-[#222326] p-5"
                >
                  <span className="text-xs font-semibold text-[#ff9297]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h2 className="mt-2 text-lg font-medium text-white">
                    {feat.title}
                  </h2>
                  {feat.description && (
                    <p className="mt-2 text-sm leading-6 text-stone-300">
                      {feat.description}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        {gallery.length > 0 && (
          <div className="mt-12">
            <p className="section-index">
              <span>Showcase /</span> {service.title} Gallery
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((item) => (
                <figure
                  key={item.id}
                  className="overflow-hidden rounded-xl bg-[#222326]"
                >
                  {item.media_type === "video" ? (
                    <video
                      src={item.image_url}
                      controls
                      playsInline
                      preload="metadata"
                      className="aspect-[1.45] w-full object-cover"
                    />
                  ) : (
                    <StudioImage
                      src={item.image_url}
                      alt={item.alt_text || item.caption}
                      className="aspect-[1.45] w-full object-cover"
                    />
                  )}
                  <figcaption className="p-4 text-sm text-stone-200">
                    {item.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
