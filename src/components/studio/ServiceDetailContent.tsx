"use client";

import Link from "next/link";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { Arrow } from "@/components/studio/StudioIcons";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { StudioImage } from "@/components/studio/StudioMedia";
import {
  getLocalizedServiceDetailText,
  useServiceLanguage,
} from "@/components/studio/ServiceLanguageContext";
import type { GalleryItem, ServiceFeature, ServiceItem } from "@/types/cms";

export function ServiceDetailContent({
  service,
  features,
  gallery,
  whatsappUrl,
}: {
  service: ServiceItem;
  features: ServiceFeature[];
  gallery: GalleryItem[];
  whatsappUrl: string | null;
}) {
  const { language } = useServiceLanguage();
  const copy = getLocalizedServiceDetailText(service, features, language);

  return (
    <section
      className="studio-shell min-w-0 overflow-x-clip pt-8 pb-8 md:pt-12"
      lang={language}
    >
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-stone-400">
        <Link href="/" className="hover:text-white">
          Home
        </Link>
        <span>/</span>
        <Link href="/services" className="hover:text-white">
          Services
        </Link>
        <span>/</span>
        <span className="truncate text-[#ff9297]">{copy.title}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div className="min-w-0">
          <ScrollReveal direction="left" delay={0}>
            <p className="section-index">{copy.tag}</p>
            <h1
              className={`hero-title mt-3 break-words ${
                language === "ml"
                  ? "!text-[clamp(1.75rem,5.2vw,4.5rem)] !leading-[1.12]"
                  : ""
              }`}
            >
              {copy.title}
            </h1>
          </ScrollReveal>
          <ScrollReveal delay={0.12}>
            <p className="mt-5 max-w-[54ch] text-base leading-7 text-stone-200">
              {copy.fullDescription}
            </p>

            {service.starting_price && (
              <div className="mt-5 inline-flex max-w-full items-center gap-2 rounded-lg border border-white/10 bg-[#222426] px-4 py-2.5 text-sm">
                <span className="text-stone-400">{copy.startingFromLabel}</span>
                <span className="font-semibold text-white">
                  {service.starting_price}
                </span>
              </div>
            )}
          </ScrollReveal>

          <ScrollReveal delay={0.2}>
            <div className="mt-7 flex w-full min-w-0 items-center gap-2 sm:w-auto sm:flex-wrap sm:gap-3">
              <Link
                href={`/contact?service=${encodeURIComponent(service.slug)}`}
                className={`studio-button min-w-0 overflow-hidden justify-center px-3 text-xs sm:flex-none sm:px-4 sm:text-sm ${
                  whatsappUrl ? "flex-1" : "w-full sm:w-auto"
                }`}
              >
                <span className="min-w-0 truncate">{copy.bookLabel}</span>
                <Arrow className="size-3.5 shrink-0 sm:size-4" />
              </Link>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-3 text-xs font-semibold text-[#0b1f12] hover:opacity-90 sm:gap-2 sm:px-4 sm:text-sm"
                >
                  <MessageCircle className="size-3.5 shrink-0 fill-current sm:size-4" />
                  <span className="sm:hidden">WhatsApp</span>
                  <span className="hidden sm:inline">Ask on WhatsApp</span>
                </a>
              )}
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal variant="card" delay={0.12}>
          <div className="min-w-0 aspect-[1.3] w-full overflow-hidden rounded-xl bg-[#222326]">
            <StudioImage
              src={service.image_url}
              alt={copy.title}
              className="size-full object-cover"
              eager
            />
          </div>
        </ScrollReveal>
      </div>

      {copy.benefits.length > 0 && (
        <div className="mt-12 rounded-xl bg-[#eeece8] p-6 text-[#222326] sm:p-8">
          <ScrollReveal direction="left">
            <p className="section-index light-index">
              <span>{copy.benefitsHeadingPrefix}</span> {copy.benefitsHeadingRest}
            </p>
          </ScrollReveal>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {copy.benefits.map((benefit, idx) => (
              <ScrollReveal
                key={idx}
                variant="card"
                delay={Math.min(idx, 5) * 0.06}
                className="flex"
              >
                <li className="flex w-full min-w-0 items-start gap-2.5 rounded-lg bg-white/70 p-4 text-sm font-medium text-neutral-900">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#a81525]" />
                  <span className="min-w-0 break-words">{benefit}</span>
                </li>
              </ScrollReveal>
            ))}
          </ul>
        </div>
      )}

      {copy.features.length > 0 && (
        <div className="mt-12">
          <ScrollReveal direction="left">
            <p className="section-index">
              <span>{copy.featuresHeadingPrefix}</span> {copy.featuresHeadingRest}
            </p>
          </ScrollReveal>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {copy.features.map((feat, idx) => (
              <ScrollReveal
                key={feat.id}
                variant="card"
                delay={Math.min(idx, 5) * 0.07}
                className="flex"
              >
                <article className="w-full min-w-0 rounded-xl bg-[#222326] p-5">
                  <span className="text-xs font-semibold text-[#ff9297]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h2 className="mt-2 break-words text-lg font-medium text-white">
                    {feat.title}
                  </h2>
                  {feat.description && (
                    <p className="mt-2 text-sm leading-6 text-stone-300">
                      {feat.description}
                    </p>
                  )}
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      )}

      {gallery.length > 0 && (
        <div className="mt-12">
          <ScrollReveal direction="left">
            <p className="section-index">
              <span>{copy.galleryHeadingPrefix}</span> {copy.galleryHeadingRest}
            </p>
          </ScrollReveal>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((item, idx) => (
              <ScrollReveal
                key={item.id}
                variant="card"
                delay={Math.min(idx, 5) * 0.07}
                className="flex"
              >
                <figure className="w-full min-w-0 overflow-hidden rounded-xl bg-[#222326]">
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
              </ScrollReveal>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
