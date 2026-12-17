"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { Arrow } from "@/components/studio/StudioIcons";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { StudioImage } from "@/components/studio/StudioMedia";
import type { TestimonialItem } from "@/types/cms";

export function TestimonialsSection({
  indexLabel,
  title,
  description,
  testimonials,
  showViewAll = false,
  swipeOnMobile = true,
  lightSurface = false,
  asH1 = false,
}: {
  indexLabel: string;
  title: string;
  description?: string;
  testimonials: TestimonialItem[];
  showViewAll?: boolean;
  swipeOnMobile?: boolean;
  lightSurface?: boolean;
  asH1?: boolean;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [cardsRevealed, setCardsRevealed] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const node = listRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setCardsRevealed(entry.isIntersecting);
      },
      { threshold: 0.08, rootMargin: "0px 0px -10% 0px" }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!cardsRevealed || !swipeOnMobile || paused || testimonials.length < 2) {
      return;
    }

    const timer = window.setInterval(() => {
      const track = listRef.current;
      if (!track || document.hidden || track.matches(":focus-within")) return;
      if (track.scrollWidth <= track.clientWidth + 4) return;

      const first = track.children[0] as HTMLElement | undefined;
      const second = track.children[1] as HTMLElement | undefined;
      if (!first || !second) return;

      const step = second.offsetLeft - first.offsetLeft;
      if (step <= 0) return;

      const end = track.scrollWidth - track.clientWidth;
      const atEnd = track.scrollLeft >= end - 4;
      const nextIndex = Math.floor((track.scrollLeft + 4) / step) + 1;

      track.scrollTo({
        left: atEnd ? 0 : Math.min(end, nextIndex * step),
        behavior: "smooth",
      });
    }, 3500);

    return () => window.clearInterval(timer);
  }, [cardsRevealed, swipeOnMobile, paused, testimonials.length]);

  if (testimonials.length === 0) return null;

  const safeIndex = (indexLabel ?? "").replace(/^\d+\s*\/\s*/, "");
  const slashIndex = safeIndex.indexOf("/");
  const prefix =
    slashIndex === -1 ? safeIndex : safeIndex.slice(0, slashIndex + 1);
  const rest = slashIndex === -1 ? "" : safeIndex.slice(slashIndex + 1);

  const content = (
    <>
      <div className="mb-6 text-center sm:mb-8">
        <ScrollReveal direction="left">
          <div>
            <p className={`section-index ${lightSurface ? "light-index" : ""}`}>
              <span>{prefix}</span>
              {rest}
            </p>
            {asH1 ? (
              <h1 id="testimonials-title" className="display-title mt-3">
                {title}
              </h1>
            ) : (
              <h2 id="testimonials-title" className="display-title mt-3">
                {title}
              </h2>
            )}
          </div>
        </ScrollReveal>
        {(description || showViewAll) && (
          <ScrollReveal delay={0.1}>
            <div className="mt-3 flex flex-col items-center gap-2">
              {description && (
                <p
                  className={`max-w-[42ch] text-sm leading-6 ${
                    lightSurface ? "text-neutral-700" : "text-stone-300"
                  }`}
                >
                  {description}
                </p>
              )}
              {showViewAll && (
                <Link
                  href="/testimonials"
                  className={`hidden min-h-10 items-center gap-1.5 text-sm font-semibold md:inline-flex ${
                    lightSurface
                      ? "text-[#a81525] hover:text-[#222326]"
                      : "text-[#ff9297] hover:text-white"
                  }`}
                >
                  All customer feedback <Arrow className="size-4" />
                </Link>
              )}
            </div>
          </ScrollReveal>
        )}
      </div>

      {swipeOnMobile && testimonials.length > 1 && (
        <p
          className={`mb-3 text-sm md:hidden ${
            lightSurface ? "text-neutral-700" : "text-stone-300"
          }`}
        >
          {testimonials.length.toString().padStart(2, "0")} reviews · Swipe
        </p>
      )}

      <div
        ref={listRef}
        onTouchStart={() => setPaused(true)}
        className={
          swipeOnMobile
            ? "service-rail mx-[calc(50%-50vw)] flex snap-x snap-mandatory gap-3 overflow-x-auto px-[clamp(1rem,4.5vw,4.5rem)] pt-1 pb-2 md:mx-0 md:px-0 md:grid md:grid-cols-2 md:overflow-visible md:pb-0 lg:grid-cols-3"
            : "grid gap-3 md:grid-cols-2 lg:grid-cols-3"
        }
      >
        {testimonials.map((item, index) => (
          <div
            key={item.id}
            style={
              cardsRevealed
                ? {
                    animation:
                      "service-card-rise 700ms cubic-bezier(0.22, 1, 0.36, 1) both",
                    animationDelay: `${Math.min(index, 8) * 140}ms`,
                  }
                : undefined
            }
            className={`flex ${
              cardsRevealed ? "" : "translate-y-[4.5rem] opacity-0"
            } ${
              swipeOnMobile
                ? "w-[calc(100vw-clamp(2rem,9vw,9rem))] shrink-0 snap-center md:w-auto md:snap-align-none"
                : ""
            }`}
          >
            <article className="card-pop flex w-full flex-col justify-between rounded-xl border border-white/5 bg-[#222326] p-6 text-white">
              <div>
                <div
                  className="flex items-center gap-1 text-[#ff9297]"
                  aria-label={`${item.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`size-4 ${
                        idx < item.rating
                          ? "fill-[#ff9297] text-[#ff9297]"
                          : "text-stone-600"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-6 text-stone-200">
                  “{item.feedback}”
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-4">
                {item.image_url ? (
                  <StudioImage
                    src={item.image_url}
                    alt={item.customer_name}
                    className="size-10 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="grid size-10 shrink-0 place-items-center rounded-full bg-[#bc1520] text-xs font-semibold text-white">
                    {item.customer_name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {item.customer_name}
                  </p>
                  {item.vehicle_info && (
                    <p className="line-clamp-2 text-xs leading-4 text-stone-400">
                      {item.vehicle_info}
                    </p>
                  )}
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </>
  );

  if (lightSurface) {
    return (
      <section
        id="testimonials"
        className="w-full overflow-x-clip bg-[#eeece8] py-8 text-[#222326] sm:py-12"
        aria-labelledby="testimonials-title"
      >
        <div className="studio-shell">{content}</div>
      </section>
    );
  }

  return (
    <section
      id="testimonials"
      className="studio-shell studio-section overflow-x-clip"
      aria-labelledby="testimonials-title"
    >
      {content}
    </section>
  );
}
