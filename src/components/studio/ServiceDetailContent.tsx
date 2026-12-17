"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { PageHeroBanner } from "@/components/studio/PageHeroBanner";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { StudioImage } from "@/components/studio/StudioMedia";
import { VisitStudioSection } from "@/components/studio/VisitStudioSection";
import {
  getLocalizedServiceDetailText,
  useServiceLanguage,
} from "@/components/studio/ServiceLanguageContext";
import type {
  GalleryItem,
  ServiceFaqItem,
  ServiceFeature,
  ServiceItem,
  SiteSettings,
} from "@/types/cms";

export function ServiceDetailContent({
  service,
  settings,
  features = [],
  gallery = [],
  whatsappUrl,
}: {
  service: ServiceItem;
  settings?: SiteSettings | null;
  features?: ServiceFeature[];
  gallery?: GalleryItem[];
  whatsappUrl: string | null;
}) {
  const { language } = useServiceLanguage();
  const copy = getLocalizedServiceDetailText(service, features, language);

  const serviceImages = [
    ...(service.gallery_images ?? [])
      .filter((img) => Boolean(img?.url?.trim()))
      .map((img, idx) => ({
        id: `svc-img-${idx}`,
        url: img.url.trim(),
        alt: `${copy.title} image ${idx + 1}`,
      })),
    ...gallery
      .filter((item) => item.media_type !== "video" && Boolean(item.image_url?.trim()))
      .map((item) => ({
        id: item.id,
        url: item.image_url,
        alt: item.alt_text || item.caption || copy.title,
      })),
  ];

  const firstImage = serviceImages[0] ?? null;
  const otherImages = serviceImages.slice(1);

  const faqs: ServiceFaqItem[] = (service.faqs ?? [])
    .slice(0, 5)
    .filter((f) => Boolean(f?.question?.trim()) && Boolean(f?.answer?.trim()));

  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    alt: string;
  } | null>(null);

  const hasCoverBanner = Boolean(service.image_url?.trim());

  return (
    <div lang={language} className="bg-[#000000]">
      <PageHeroBanner imageUrl={service.image_url} title={copy.title} />

      {/* Full-width white background */}
      <div className="w-full bg-white">
        <section className="studio-shell min-w-0 overflow-x-clip py-10 md:py-14">
          {/* Left: narrower, taller image | Right: text */}
          <div
            className={`grid gap-8 lg:items-center lg:gap-12 ${
              firstImage ? "lg:grid-cols-[0.8fr_1.2fr]" : "lg:grid-cols-1"
            }`}
          >
            {firstImage && (
              <ScrollReveal variant="card" delay={0.04}>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxImage({ url: firstImage.url, alt: firstImage.alt })
                  }
                  className="group block w-full overflow-hidden rounded-xl bg-neutral-100"
                >
                  <StudioImage
                    src={firstImage.url}
                    alt={firstImage.alt}
                    className="aspect-[1] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    eager
                  />
                </button>
              </ScrollReveal>
            )}

            <div className="min-w-0">
              <ScrollReveal delay={0}>
                {hasCoverBanner ? (
                  <h2 className="display-title break-words !text-neutral-900">
                    {copy.title}
                  </h2>
                ) : (
                  <h1
                    className={`hero-title break-words !text-neutral-900 ${
                      language === "ml"
                        ? "!text-[clamp(1.75rem,5.2vw,4.5rem)] !leading-[1.12]"
                        : ""
                    }`}
                  >
                    {copy.title}
                  </h1>
                )}
              </ScrollReveal>

              {service.description?.trim() && (
                <ScrollReveal delay={0.08}>
                  <p className="mt-4 text-base leading-7 font-medium text-neutral-900 sm:text-lg">
                    {service.description}
                  </p>
                </ScrollReveal>
              )}

              {copy.fullDescription?.trim() &&
                copy.fullDescription.trim() !== service.description?.trim() && (
                  <ScrollReveal delay={0.14}>
                    <p className="mt-4 text-sm leading-7 whitespace-pre-line text-neutral-600 sm:text-base">
                      {copy.fullDescription}
                    </p>
                  </ScrollReveal>
                )}
            </div>
          </div>

          {/* Questions & Answers (all visible, no accordion) */}
          {faqs.length > 0 && (
            <div className="mt-14">
              <ScrollReveal>
                <p className="section-index">Questions &amp; Answers</p>
              </ScrollReveal>
              <div className="mt-5 space-y-6">
                {faqs.map((faq, idx) => (
                  <ScrollReveal
                    key={idx}
                    variant="card"
                    delay={Math.min(idx, 5) * 0.06}
                  >
                    <div>
                      <h3 className="text-base font-semibold tracking-[-0.02em] text-neutral-900 sm:text-lg">
                        {faq.question}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-neutral-600 sm:text-base sm:leading-7">
                        {faq.answer}
                      </p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          )}

          {/* Other Images */}
          {otherImages.length > 0 && (
            <div className="mt-14">
              <ScrollReveal>
                <p className="section-index">Gallery</p>
              </ScrollReveal>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {otherImages.map((img, idx) => (
                  <ScrollReveal
                    key={img.id}
                    variant="card"
                    delay={Math.min(idx, 5) * 0.07}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxImage({ url: img.url, alt: img.alt })
                      }
                      className="group block w-full overflow-hidden rounded-xl bg-neutral-100"
                    >
                      <StudioImage
                        src={img.url}
                        alt={img.alt}
                        className="aspect-[1.45] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </button>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {settings && (
        <VisitStudioSection
          settings={settings}
          whatsappUrl={whatsappUrl}
          surface="black"
        />
      )}

      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-[#101113]"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close image preview"
              className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-lg bg-black/75 text-white hover:bg-[#bc1520]"
            >
              <X className="size-5" />
            </button>
            <StudioImage
              src={lightboxImage.url}
              alt={lightboxImage.alt}
              className="max-h-[82dvh] w-full bg-white object-contain"
              eager
            />
          </div>
        </div>
      )}
    </div>
  );
}