"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { StudioImage } from "@/components/studio/StudioMedia";
import type { WhyChooseUsItem } from "@/types/cms";

export function WhyChooseUsSection({
  indexLabel,
  title,
  imageUrl,
  imageAlt,
  items,
}: {
  indexLabel?: string | null;
  title?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  items: WhyChooseUsItem[];
}) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const cleanIndex = (indexLabel ?? "").replace(/^\d+\s*\/\s*/, "").trim();
  const cleanTitle = (title ?? "").trim();
  const cleanImage = (imageUrl ?? "").trim();

  if (!cleanIndex && !cleanTitle && !cleanImage && items.length === 0) {
    return null;
  }

  return (
    <section
      id="why-choose-us"
      className="w-full overflow-x-clip bg-[#000000] py-12 text-white sm:py-16"
      aria-labelledby={cleanTitle ? "why-choose-us-title" : undefined}
    >
      <div className="studio-shell">
        <div
          className={`grid gap-8 lg:items-center lg:gap-12 ${
            cleanImage ? "lg:grid-cols-[1fr_1.1fr]" : "lg:grid-cols-1"
          }`}
        >
          {cleanImage && (
            <ScrollReveal variant="card" delay={0.05}>
              <div className="aspect-[1.2] overflow-hidden rounded-xl bg-[#141517]">
                <StudioImage
                  src={cleanImage}
                  alt={imageAlt?.trim() || cleanTitle}
                  className="size-full object-cover"
                />
              </div>
            </ScrollReveal>
          )}

          <div className="min-w-0">
            {(cleanIndex || cleanTitle) && (
              <ScrollReveal delay={0}>
                <div className="mb-6">
                  {cleanIndex && <p className="section-index">{cleanIndex}</p>}
                  {cleanTitle && (
                    <h2
                      id="why-choose-us-title"
                      className="display-title mt-3 text-white"
                    >
                      {cleanTitle}
                    </h2>
                  )}
                </div>
              </ScrollReveal>
            )}

            {items.length > 0 && (
              <div className="space-y-3">
                {items.map((item, idx) => {
                  const isOpen = openId === item.id;
                  const panelId = `why-choose-panel-${item.id}`;
                  return (
                    <ScrollReveal
                      key={item.id}
                      variant="card"
                      delay={Math.min(idx, 6) * 0.07}
                    >
                      <div
                        className={`overflow-hidden rounded-xl transition-colors duration-200 ${
                          isOpen
                            ? "bg-[#1a1b1f]"
                            : "bg-[#121316] hover:bg-[#17181c]"
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() =>
                            setOpenId((curr) =>
                              curr === item.id ? null : item.id
                            )
                          }
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                        >
                          <span className="text-base font-medium tracking-[-0.02em] text-white sm:text-lg">
                            {item.title}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`grid size-8 shrink-0 place-items-center rounded-lg transition-colors duration-200 ${
                              isOpen
                                ? "bg-[#bc1520] text-white"
                                : "bg-white/5 text-[#ff9297]"
                            }`}
                          >
                            <ChevronDown
                              className={`size-4 transition-transform duration-300 ${
                                isOpen ? "rotate-180" : ""
                              }`}
                            />
                          </span>
                        </button>

                        <div
                          id={panelId}
                          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                            isOpen
                              ? "grid-rows-[1fr] opacity-100"
                              : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <div className="overflow-hidden">
                            {item.description && (
                              <p className="px-5 pb-5 text-sm leading-6 whitespace-pre-line text-stone-300 sm:px-6">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

