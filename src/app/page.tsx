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
import { WhyChooseUsSection } from "@/components/studio/WhyChooseUsSection";
import { VisitStudioSection } from "@/components/studio/VisitStudioSection";
import { GalleryShowcaseVideo } from "@/components/studio/GalleryShowcaseVideo";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { StatCounter } from "@/components/studio/StatCounter";
import { Arrow } from "@/components/studio/StudioIcons";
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

function stripLeadingIndex(text?: string | null) {
  return (text ?? "").replace(/^\d+\s*\/\s*/, "");
}

function SectionIndex({ children }: { number?: string; children: string }) {
  return <p className="section-index">{stripLeadingIndex(children)}</p>;
}

function SplitLabel({
  text,
  light = false,
}: {
  text?: string | null;
  light?: boolean;
}) {
  const safe = stripLeadingIndex(text);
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
    brands,
    gallery,
    testimonials,
    whyChooseUs,
  } = site;

  if (!configured || (!settings && !hero && services.length === 0)) {
    return (
      <PublicShell site={site}>
        <section className="studio-shell py-20">
          <div className="rounded-2xl border border-white/10 bg-[#1e1f21] p-8 sm:p-12">
            <p className="section-index">Setup Required</p>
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
          className="w-full bg-[var(--hero-backdrop-bg,#000000)] pb-9"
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
                  {hero.cta_text}
                </Link>
              )}
            </div>
          </div>

          {stats.length > 0 && (
            <dl className="hero-stats mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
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
        id="about-us"
        className="w-full overflow-x-clip bg-white py-10 text-[#222326] sm:py-14"
        aria-labelledby="about-title"
      >
        <div className="studio-shell">
          <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-10">
            <ScrollReveal variant="card" delay={0.05}>
              <div className="aspect-[1.45] overflow-hidden rounded-xl bg-neutral-100">
                <StudioImage
                  src={settings?.about_image_url || "/detailing-process.png"}
                  alt={
                    settings?.about_image_alt ||
                    settings?.about_title ||
                    "About our detailing studio"
                  }
                  className="size-full object-cover object-[center_42%]"
                />
              </div>
            </ScrollReveal>

            <div>
              <ScrollReveal direction="left" delay={0}>
                <p className="section-index light-index">
                  {stripLeadingIndex(settings?.about_index) || "About Us"}
                </p>
                <h2
                  id="about-title"
                  className="display-title mt-3 text-[#222326]"
                >
                  {settings?.about_heading ||
                    settings?.about_title ||
                    "Good finishes come from careful work."}
                </h2>
              </ScrollReveal>
              {settings?.about_description && (
                <ScrollReveal delay={0.14}>
                  <p className="mt-4 max-w-[54ch] text-sm leading-6 text-neutral-700 sm:text-base sm:leading-7">
                    {settings.about_description}
                  </p>
                </ScrollReveal>
              )}
              <ScrollReveal delay={0.22}>
                <Link
                  href="/about"
                  className="studio-button mt-6 inline-flex"
                >
                  More about us
                </Link>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      <section
        id="services"
        className="w-full bg-[#eeece8] py-8 text-[#222326] sm:py-12"
        aria-labelledby="services-title"
      >
        <div className="studio-shell">
          <ScrollReveal>
            <div className="section-heading flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div className="min-w-0 flex-1">
                <p className="section-index light-index">
                  {stripLeadingIndex(settings?.services_index) || "Our Services"}
                </p>
                <h2 id="services-title" className="display-title mt-3">
                  {settings?.services_title || "Care in every detail."}
                </h2>
              </div>
              <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
                {settings?.services_description && (
                  <p className="max-w-[36ch] text-sm leading-6 text-neutral-700 md:text-right">
                    {settings.services_description}
                  </p>
                )}
                <Link
                  href="/services"
                  className="hidden min-h-10 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#a81525] hover:text-[#222326] md:inline-flex"
                >
                  View all services <Arrow className="size-4" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
          <ServiceCarousel services={services} lightSurface />
          <div className="mt-6 md:hidden">
            <Link
              href="/services"
              className="studio-button w-full justify-center"
            >
              View all services
            </Link>
          </div>
        </div>
      </section>

      {brands.length > 0 && (
        <BrandsMarquee
          indexLabel={stripLeadingIndex(settings?.brands_index) || "All makes welcome"}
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
        const homePool = [
          ...featured,
          ...gallery.filter((g) => !g.show_on_home),
        ].slice(0, 3);
        if (homePool.length === 0) return null;

        const imageItems = homePool.filter((g) => g.media_type !== "video");
        const leftItem = imageItems[0] ?? homePool[0];
        const remaining = homePool.filter((g) => g.id !== leftItem.id);
        const rightTopItem =
          remaining.find((g) => g.media_type !== "video") ?? remaining[0];
        const rightBottomItem = remaining.find((g) => g.id !== rightTopItem?.id);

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
            className="w-full bg-white py-10 text-[#222326] sm:py-14"
            aria-labelledby="gallery-title"
          >
            <div className="studio-shell">
              <ScrollReveal>
                <div className="section-heading !flex-col !items-start gap-3 md:!flex-row md:!flex-nowrap md:!items-end md:justify-between md:gap-6">
                  <div className="w-full min-w-0 md:flex-1">
                    <p className="section-index light-index">
                      {stripLeadingIndex(settings?.gallery_index) || "Gallery"}
                    </p>
                    <h2 id="gallery-title" className="display-title mt-3 text-[#222326]">
                      {settings?.gallery_title || "Inside the studio."}
                    </h2>
                  </div>
                  <Link
                    href="/gallery"
                    className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#a81525] hover:text-[#222326]"
                  >
                    View full gallery <Arrow className="size-4" />
                  </Link>
                </div>
              </ScrollReveal>

            <div className="grid gap-3 md:h-[28rem] md:grid-cols-[1.45fr_1fr] md:items-stretch lg:h-[34rem]">
              {/* Left large featured showcase */}
              <ScrollReveal variant="card" delay={0} className="h-full min-h-0">
                <Link
                  href="/gallery"
                  className="group relative block h-full overflow-hidden rounded-xl bg-[#222326]"
                >
                  <div className="h-full overflow-hidden">
                    {renderMedia(leftItem, "aspect-[1.55] md:aspect-auto md:h-full")}
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pt-12 pb-4 text-sm text-stone-100">
                    <span className="font-medium group-hover:text-white">
                      {leftItem.caption}
                    </span>
                    <span className="shrink-0 font-semibold text-[#ff9297]">01</span>
                  </div>
                </Link>
              </ScrollReveal>

              {/* Right column: 2nd & 3rd side-by-side on mobile, stacked vertically matching left height on tablet/desktop */}
              {(rightTopItem || rightBottomItem) && (
                <div
                  className={`grid min-h-0 grid-cols-2 gap-3 md:h-full md:grid-cols-1 md:gap-3 ${
                    rightTopItem && rightBottomItem
                      ? "md:grid-rows-[minmax(0,1fr)_minmax(0,1fr)]"
                      : "md:grid-rows-[minmax(0,1fr)]"
                  }`}
                >
                  {rightTopItem && (
                    <ScrollReveal variant="card" delay={0.1} className="h-full min-h-0">
                      <Link
                        href="/gallery"
                        className="group relative block h-full overflow-hidden rounded-xl bg-[#222326]"
                      >
                        <div className="h-full overflow-hidden">
                          {renderMedia(
                            rightTopItem,
                            "aspect-[1.35] sm:aspect-[1.55] md:aspect-auto md:h-full"
                          )}
                        </div>
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pt-10 pb-3 text-xs text-stone-100 sm:gap-4 sm:px-4 sm:pb-4 sm:text-sm">
                          <span className="line-clamp-1 font-medium group-hover:text-white">
                            {rightTopItem.caption}
                          </span>
                          <span className="shrink-0 font-semibold text-[#ff9297]">02</span>
                        </div>
                      </Link>
                    </ScrollReveal>
                  )}

                  {rightBottomItem && (
                    <ScrollReveal variant="card" delay={0.2} className="h-full min-h-0">
                      <Link
                        href="/gallery"
                        className="group relative block h-full overflow-hidden rounded-xl bg-[#222326]"
                      >
                        <div className="h-full overflow-hidden">
                          {renderMedia(
                            rightBottomItem,
                            "aspect-[1.35] sm:aspect-[1.55] md:aspect-auto md:h-full"
                          )}
                        </div>
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pt-10 pb-3 text-xs text-stone-100 sm:gap-4 sm:px-4 sm:pb-4 sm:text-sm">
                          <span className="line-clamp-1 font-medium group-hover:text-white">
                            {rightBottomItem.caption}
                          </span>
                          <span className="shrink-0 font-semibold text-[#ff9297]">
                            {rightTopItem ? "03" : "02"}
                          </span>
                        </div>
                      </Link>
                    </ScrollReveal>
                  )}
                </div>
              )}
            </div>
            </div>
          </section>
        );
      })()}

      <WhyChooseUsSection
        indexLabel={settings?.why_choose_index}
        title={settings?.why_choose_title}
        imageUrl={settings?.why_choose_image_url}
        imageAlt={settings?.why_choose_image_alt}
        items={whyChooseUs}
      />

      {settings && <VisitStudioSection settings={settings} whatsappUrl={whatsappUrl} />}

      {/* Customer Feedback immediately above the footer */}
      <TestimonialsSection
        indexLabel={stripLeadingIndex(settings?.testimonials_index) || "Client Voices"}
        title={settings?.testimonials_title || "Trusted by car enthusiasts."}
        testimonials={testimonials}
        lightSurface
      />
    </PublicShell>
  );
}
