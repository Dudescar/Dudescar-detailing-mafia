import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/cms";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getCentralBusinessInfo } from "@/lib/business-info";
import {
  buildLocalBusinessSchema,
  buildWebPageSchema,
  buildWebSiteSchema,
} from "@/lib/seo-schema";
import { JsonLd } from "@/components/studio/JsonLd";
import { PublicShell } from "@/components/studio/PublicShell";
import { HeroMedia } from "@/components/studio/HeroMedia";
import { ServiceCarousel } from "@/components/studio/ServiceCarousel";
import { BrandsMarquee } from "@/components/studio/BrandsMarquee";
import { TestimonialsSection } from "@/components/studio/TestimonialsSection";
import { GalleryShowcaseVideo } from "@/components/studio/GalleryShowcaseVideo";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { StatCounter } from "@/components/studio/StatCounter";
import { Arrow, ProcessIcon } from "@/components/studio/StudioIcons";
import { StudioImage } from "@/components/studio/StudioMedia";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { settings, hero } = await getPublicSiteData();
  const info = getCentralBusinessInfo(settings);
  const title = `${info.businessName} — Car Detailing Studio in ${info.shortLocation}`;
  const description =
    settings?.footer_description ||
    `Professional car and bike detailing in ${info.fullAddress}. Paint Protection Film (PPF), Ceramic & Graphene Coating, Sunfilm, and Underbody Protection.`;
  const ogImage =
    hero?.desktop_image_url || settings?.about_image_url || "/studio-car.png";

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: "/",
      title,
      description,
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

function SectionIndex({ number, children }: { number: string; children: string }) {
  return (
    <p className="section-index">
      <span>{number} /</span> {children}
    </p>
  );
}

function SplitLabel({
  text,
  light = false,
}: {
  text?: string | null;
  light?: boolean;
}) {
  const safe = text ?? "";
  if (!safe) return null;
  const slashIndex = safe.indexOf("/");
  if (slashIndex === -1) {
    return (
      <p className={`section-index ${light ? "light-index" : ""}`}>{safe}</p>
    );
  }
  return (
    <p className={`section-index ${light ? "light-index" : ""}`}>
      <span>{safe.slice(0, slashIndex).trim()}</span>{" "}
      {safe.slice(slashIndex).trim()}
    </p>
  );
}

export default async function HomePage() {
  const site = await getPublicSiteData();
  const {
    configured,
    dbError,
    settings,
    hero,
    stats,
    services,
    processSteps,
    brands,
    gallery,
    testimonials,
  } = site;

  if (!configured || (!settings && !hero && services.length === 0)) {
    return (
      <PublicShell site={site}>
        <section className="studio-shell py-20">
          <div className="rounded-2xl border border-white/10 bg-[#1e1f21] p-8 sm:p-12">
            <p className="section-index">
              <span>01 /</span> Setup Required
            </p>
            <h1 className="display-title mt-4">
              {dbError
                ? "Database permissions or schema incomplete."
                : configured
                  ? "Database content is empty."
                  : "Connect Supabase to load studio content."}
            </h1>
            <p className="mt-4 max-w-[58ch] text-sm leading-6 text-stone-300">
              {dbError
                ? `Supabase reported: ${dbError}. Re-run supabase/schema.sql in the Supabase SQL Editor to apply table grants and seed data.`
                : configured
                  ? "Run supabase/schema.sql in the Supabase SQL Editor or sign in to the Admin Dashboard to publish your Hero Banner, Services, Gallery, and Website Settings."
                  : "Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to your environment variables, run supabase/schema.sql, and manage your site from /admin."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/admin" className="studio-button">
                Open Admin Dashboard <Arrow className="size-4" />
              </Link>
              <Link href="/contact" className="studio-button studio-button-light">
                Booking Enquiry
              </Link>
            </div>
          </div>
        </section>
      </PublicShell>
    );
  }

  const businessName =
    settings?.business_name || settings?.studio_name || "Dudes Car Detailing Mafia";
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    `Hello ${businessName}, I would like to book a detailing consultation.`
  );

  const hasMobileHeroVideo =
    Boolean(hero?.media_enabled) &&
    hero?.media_type === "video" &&
    Boolean(hero?.mobile_video_url);

  return (
    <PublicShell
      site={site}
      flushFooter={Boolean(settings) || testimonials.length > 0}
    >
      <JsonLd
        data={[
          buildLocalBusinessSchema(site),
          buildWebSiteSchema(site),
          buildWebPageSchema({
            path: "/",
            title: `${businessName} — Car Detailing Studio in Rajakkad, Idukki, Kerala`,
            description:
              "Professional car and bike detailing in Rajakkad (NR City), Idukki, Kerala.",
          }),
        ]}
      />
      {hero && (
        <section
          id="home"
          className="w-full bg-[var(--hero-backdrop-bg,#000000)] pb-10 sm:pb-14"
          aria-labelledby="hero-title"
        >
          <div className="hero-shell">
            <div
              className={`hero-stage ${hasMobileHeroVideo ? "hero-stage--mobile-video" : ""}`}
            >
            <HeroMedia hero={hero} />
            <div className="hero-copy">
              <h1 id="hero-title" className="hero-title hero-enter">
                {hero.heading_line1}
                {hero.heading_line2 && (
                  <>
                    <br />
                    <span>{hero.heading_line2}</span>
                  </>
                )}
              </h1>
              {hero.description && (
                <p className="hero-enter-delay-1 mt-5 max-w-[32ch] text-base leading-6 text-stone-200">
                  {hero.description}
                </p>
              )}
              {hero.cta_text && (
                <Link
                  href={hero.cta_href || "/services"}
                  className="studio-button hero-enter-delay-2 mt-5 w-fit self-start !min-h-[38px] px-3.5 py-2 text-xs sm:mt-6 sm:!min-h-[46px] sm:px-4 sm:text-sm"
                >
                  {hero.cta_text} <Arrow className="size-4" />
                </Link>
              )}
            </div>

            {(hero.highlight_title || hero.highlight_description) && (
              <aside className="hero-note hero-enter-delay-3">
                <div className="flex items-center justify-between gap-4">
                  <SplitLabel text={hero.highlight_index || "01 / Studio highlight"} />
                  <span
                    className="size-2 shrink-0 rounded-full bg-[#ff6972]"
                    aria-hidden="true"
                  />
                </div>
                <h2 className="mt-5 text-2xl leading-tight tracking-[-0.04em]">
                  {hero.highlight_title}
                </h2>
                <div className="mt-4 grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-3">
                  <p className="text-sm leading-5 text-stone-200">
                    {hero.highlight_description}
                  </p>
                  {hero.highlight_image_url && (
                    <StudioImage
                      src={hero.highlight_image_url}
                      alt=""
                      className="size-20 rounded-md object-cover"
                    />
                  )}
                </div>
                <Link
                  href={hero.highlight_cta_href || "/contact"}
                  className="mt-3 flex min-h-11 items-center justify-between gap-4 rounded-md bg-[#2e2f32] px-3 text-sm font-medium transition-colors hover:bg-[#404145]"
                >
                  {hero.highlight_cta_text || "Talk to the studio"}{" "}
                  <Arrow className="size-4 shrink-0 text-[#ff9297]" />
                </Link>
              </aside>
            )}
          </div>

          {stats.length > 0 && (
            <dl className="hero-stats mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
              {stats.map((stat, index) => (
                <ScrollReveal
                  key={stat.id}
                  variant="card"
                  delay={index * 0.08}
                  className="flex min-w-0"
                >
                  <div
                    className={`card-pop flex w-full min-w-0 flex-col rounded-lg p-3.5 sm:p-5 ${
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
                </ScrollReveal>
              ))}
            </dl>
          )}
          </div>
        </section>
      )}

      <section
        id="services"
        className="w-full bg-[#eeece8] py-8 text-[#222326] sm:py-12"
        aria-labelledby="services-title"
      >
        <div className="studio-shell">
          <ScrollReveal>
            <div className="section-heading">
              <div>
                <p className="section-index light-index">
                  <span>02 /</span> {settings?.services_index || "Services"}
                </p>
                <h2 id="services-title" className="display-title mt-3">
                  {settings?.services_title || "Care in every detail."}
                </h2>
              </div>
              <div className="flex flex-col items-start gap-2 sm:items-end">
                {settings?.services_description && (
                  <p className="max-w-[34ch] text-sm leading-6 text-neutral-700 sm:text-right">
                    {settings.services_description}
                  </p>
                )}
                <Link
                  href="/services"
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#a81525] hover:text-[#222326]"
                >
                  View all services <Arrow className="size-4" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
          <ServiceCarousel services={services} lightSurface />
        </div>
      </section>

      {settings && (
        <section
          id="about-us"
          className="studio-shell studio-section"
          aria-labelledby="about-title"
        >
          <ScrollReveal>
            <div className="grid gap-2 lg:grid-cols-[1.15fr_1fr] lg:items-end">
              <div>
                <SectionIndex number="03">
                  {settings.about_index || "The CAR CARE standard"}
                </SectionIndex>
                <h2 id="about-title" className="display-title mt-3 mb-6 md:mb-8">
                  {settings.about_title}
                </h2>
                <div className="aspect-[1.65] overflow-hidden rounded-xl bg-[#252627]">
                  <StudioImage
                    src={settings.about_image_url}
                    alt={settings.about_image_alt || settings.about_title}
                    className="size-full object-cover object-[center_42%]"
                  />
                </div>
              </div>
              <div className="relative rounded-xl bg-[#252629] p-5 sm:p-8 lg:-ml-10 lg:mb-5">
                <SplitLabel text={settings.about_since_label} />
                <h3 className="mt-5 max-w-[18ch] text-3xl leading-tight tracking-[-0.05em] sm:text-4xl">
                  {settings.about_heading}
                </h3>
                <p className="mt-4 max-w-[52ch] text-sm leading-6 text-stone-200">
                  {settings.about_description}
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <Link
                    href="/about"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#ff9297] hover:text-white"
                  >
                    {settings.about_cta_text || "About the studio"}{" "}
                    <Arrow className="size-4" />
                  </Link>
                  <Link
                    href="/gallery"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-stone-300 hover:text-white"
                  >
                    Explore gallery <Arrow className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {processSteps.length > 0 && (
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {processSteps.map((step, index) => (
                <ScrollReveal
                  key={step.id}
                  variant="card"
                  delay={index * 0.09}
                  className="flex"
                >
                  <article className="card-pop w-full rounded-lg bg-[#eeece8] p-5 text-[#222326] sm:p-6">
                    <div className="flex items-center justify-between text-[#a81525]">
                      <span className="text-xs font-semibold">{step.number}</span>
                      <ProcessIcon name={step.icon_name} />
                    </div>
                    <h3 className="mt-4 text-2xl tracking-[-0.04em]">{step.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-neutral-700">
                      {step.description}
                    </p>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          )}
        </section>
      )}

      {brands.length > 0 && (
        <BrandsMarquee
          indexLabel={settings?.brands_index || "04 / All makes welcome"}
          title={settings?.brands_title || "We care for all brands."}
          description={
            settings?.brands_description ||
            "From daily drivers to rare performance cars, every vehicle gets the same attention."
          }
          brands={brands}
        />
      )}

      {(() => {
        const featured = gallery.filter((g) => g.show_on_home);
        const homePool = (featured.length > 0 ? featured : gallery).slice(0, 3);
        if (homePool.length === 0) return null;

        const videoItem = homePool.find((g) => g.media_type === "video");
        const imageItems = homePool.filter((g) => g.media_type !== "video");
        const leftItem = imageItems[0] ?? homePool[0];
        const rightTopItem =
          imageItems[1] ?? (homePool[1]?.id !== leftItem.id ? homePool[1] : undefined);
        const rightBottomItem =
          videoItem && videoItem.id !== leftItem.id
            ? videoItem
            : imageItems[2];

        const renderMedia = (item: (typeof homePool)[number], aspectClass: string) =>
          item.media_type === "video" ? (
            <GalleryShowcaseVideo src={item.image_url} aspectClass={aspectClass} />
          ) : (
            <StudioImage
              src={item.image_url}
              alt={item.alt_text || item.caption}
              className={`${aspectClass} w-full object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-105`}
            />
          );

        return (
          <section
            id="gallery"
            className="studio-shell studio-section"
            aria-labelledby="gallery-title"
          >
            <ScrollReveal>
              <div className="section-heading">
                <div>
                  <SectionIndex number="05">
                    {settings?.gallery_index || "Gallery"}
                  </SectionIndex>
                  <h2 id="gallery-title" className="display-title mt-3">
                    {settings?.gallery_title || "Inside the studio."}
                  </h2>
                </div>
                <Link
                  href="/gallery"
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#ff9297] hover:text-white"
                >
                  View full gallery <Arrow className="size-4" />
                </Link>
              </div>
            </ScrollReveal>

            <div className="grid gap-3 md:grid-cols-[1.45fr_1fr] md:items-center">
              {/* Left large featured showcase centered relative to right column */}
              <ScrollReveal variant="card" delay={0}>
                <Link
                  href="/gallery"
                  className="card-pop group block overflow-hidden rounded-xl bg-[#222326]"
                >
                  <div className="overflow-hidden">
                    {renderMedia(leftItem, "aspect-[1.55]")}
                  </div>
                  <div className="flex justify-between gap-4 p-4 text-sm text-stone-200">
                    <span className="group-hover:text-white">
                      {leftItem.caption}
                    </span>
                    <span className="text-[#ff9297]">01</span>
                  </div>
                </Link>
              </ScrollReveal>

              {/* Right column: 2nd & 3rd side-by-side on mobile, stacked vertically on tablet/desktop */}
              {(rightTopItem || rightBottomItem) && (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:gap-3">
                  {rightTopItem && (
                    <ScrollReveal variant="card" delay={0.1}>
                      <Link
                        href="/gallery"
                        className="card-pop group flex h-full flex-col overflow-hidden rounded-xl bg-[#222326]"
                      >
                        <div className="overflow-hidden">
                          {renderMedia(
                            rightTopItem,
                            "aspect-[1.35] sm:aspect-[1.55] md:aspect-[1.9]"
                          )}
                        </div>
                        <div className="flex grow items-center justify-between gap-2 p-3 text-xs text-stone-200 sm:gap-4 sm:p-4 sm:text-sm">
                          <span className="line-clamp-1 group-hover:text-white">
                            {rightTopItem.caption}
                          </span>
                          <span className="shrink-0 text-[#ff9297]">02</span>
                        </div>
                      </Link>
                    </ScrollReveal>
                  )}

                  {rightBottomItem && (
                    <ScrollReveal variant="card" delay={0.2}>
                      <Link
                        href="/gallery"
                        className="card-pop group flex h-full flex-col overflow-hidden rounded-xl bg-[#222326]"
                      >
                        <div className="overflow-hidden">
                          {renderMedia(
                            rightBottomItem,
                            "aspect-[1.35] sm:aspect-[1.55] md:aspect-[1.9]"
                          )}
                        </div>
                        <div className="flex grow items-center justify-between gap-2 p-3 text-xs text-stone-200 sm:gap-4 sm:p-4 sm:text-sm">
                          <span className="line-clamp-1 group-hover:text-white">
                            {rightBottomItem.caption}
                          </span>
                          <span className="shrink-0 text-[#ff9297]">
                            {rightTopItem ? "03" : "02"}
                          </span>
                        </div>
                      </Link>
                    </ScrollReveal>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      })()}

      {settings && (
        <section
          id="contact"
          className="studio-section w-full bg-[#eeece8] py-8 sm:py-12"
          aria-labelledby="contact-title"
        >
          <ScrollReveal>
            <div className="studio-shell">
              <div className="grid overflow-hidden rounded-xl bg-[#bc1520] sm:grid-cols-[1.3fr_1fr]">
                <div className="p-6 text-center sm:p-9 sm:text-left lg:p-12">
                  <p className="section-index !text-white">
                    {settings.contact_index || "06 / Visit the studio"}
                  </p>
                  <h2
                    id="contact-title"
                    className="display-title mx-auto mt-4 max-w-[15ch] text-white sm:mx-0"
                  >
                    {settings.contact_title || "Ready for a better finish?"}
                  </h2>
                  {(() => {
                    const visitLine =
                      [
                        settings.business_address || settings.studio_location,
                        settings.opening_hours || settings.studio_hours,
                      ]
                        .filter(Boolean)
                        .join(" · ") || settings.contact_hours;
                    if (!visitLine) return null;
                    return (
                      <p className="mt-4 text-sm leading-6 text-white">
                        {visitLine}
                      </p>
                    );
                  })()}
                  <div className="mt-6 flex flex-wrap justify-center gap-3 sm:justify-start">
                    <Link href="/contact" className="studio-button studio-button-light">
                      {settings.contact_cta_text || "Book a consultation"}{" "}
                      <Arrow className="size-4" />
                    </Link>
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-white/35 bg-black/20 px-4 text-sm font-semibold text-white transition-colors hover:bg-black/35"
                      >
                        WhatsApp Studio <Arrow className="size-4" />
                      </a>
                    )}
                  </div>
                </div>
                <div className="relative min-h-48 bg-[#232426]">
                  {settings.contact_image_url && (
                    <StudioImage
                      src={settings.contact_image_url}
                      alt=""
                      className="absolute inset-0 size-full object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>
      )}

      {/* Customer Feedback immediately above the footer */}
      <TestimonialsSection
        indexLabel={settings?.testimonials_index || "06 / Client Voices"}
        title={settings?.testimonials_title || "Trusted by car enthusiasts."}
        description={
          settings?.testimonials_description ||
          "Verified reflections from vehicle owners who trust our studio."
        }
        testimonials={testimonials}
        lightSurface
      />
    </PublicShell>
  );
}
