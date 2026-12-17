"use client";

import Link from "next/link";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { Arrow } from "@/components/studio/StudioIcons";
import { StudioImage } from "@/components/studio/StudioMedia";
import {
  getLocalizedServiceBoxText,
  useServiceLanguage,
} from "@/components/studio/ServiceLanguageContext";
import type { ServiceItem } from "@/types/cms";

export function ServicesGridCards({ services }: { services: ServiceItem[] }) {
  const { language } = useServiceLanguage();

  if (services.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#222326] p-10 text-sm text-stone-300">
        No active services are published right now.
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service, index) => {
        const copy = getLocalizedServiceBoxText(service, language);
        return (
          <ScrollReveal
            key={service.id}
            variant="card"
            delay={Math.min(index, 5) * 0.08}
            className="flex"
          >
            <Link
              href={`/services/${service.slug}`}
              className="group flex h-full w-full flex-col overflow-hidden rounded-xl bg-[#222326] text-white transition-colors duration-200 hover:bg-[#bc1520]"
            >
            <div className="relative aspect-[1.25] overflow-hidden bg-[#29292c]">
              <StudioImage
                src={service.image_url}
                alt={service.title}
                className="size-full object-cover"
              />
              {service.starting_price && (
                <span className="absolute right-3 bottom-3 rounded-md bg-black/80 px-2.5 py-1 text-xs font-medium text-stone-100">
                  {copy.fromLabel} {service.starting_price}
                </span>
              )}
            </div>

            <div className="flex grow flex-col p-5" lang={language}>
              {copy.tag && (
                <span className="text-xs font-semibold tracking-wide text-[#ff9297] group-hover:text-white/95">
                  {copy.tag}
                </span>
              )}
              <h2 className="mt-1.5 text-2xl leading-tight tracking-[-0.04em] group-hover:text-white">
                {copy.title}
              </h2>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-300 group-hover:text-white/90">
                {copy.description}
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold text-[#ff9297] group-hover:text-white">
                {copy.viewBookLabel} <Arrow className="size-3.5" />
              </span>
            </div>
            </Link>
          </ScrollReveal>
        );
      })}
    </div>
  );
}
