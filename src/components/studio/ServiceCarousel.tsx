"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ServiceItem } from "@/types/cms";
import { Arrow } from "@/components/studio/StudioIcons";
import { StudioImage } from "@/components/studio/StudioMedia";
import {
  getLocalizedServiceBoxText,
  useServiceLanguage,
} from "@/components/studio/ServiceLanguageContext";

function moveServices(rail: HTMLElement, direction: -1 | 1, reduceMotion: boolean) {
  const first = rail.children[0] as HTMLElement | undefined;
  const second = rail.children[1] as HTMLElement | undefined;
  if (!first || !second) return;

  const step = second.offsetLeft - first.offsetLeft;
  if (step <= 0) return;

  const end = rail.scrollWidth - rail.clientWidth;
  const atEdge = direction === 1 ? rail.scrollLeft >= end - 2 : rail.scrollLeft <= 2;
  const index =
    direction === 1
      ? Math.floor((rail.scrollLeft + 2) / step) + 1
      : Math.ceil((rail.scrollLeft - 2) / step) - 1;

  rail.scrollTo({
    left: atEdge ? (direction === 1 ? 0 : end) : Math.min(end, Math.max(0, index * step)),
    behavior: reduceMotion || atEdge ? "instant" : "smooth",
  });
}

export function ServiceCarousel({
  services,
  lightSurface = false,
}: {
  services: ServiceItem[];
  lightSurface?: boolean;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [cardsRevealed, setCardsRevealed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const { language } = useServiceLanguage();

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(media.matches);
    if (media.matches) setCardsRevealed(true);

    const onChange = (event: MediaQueryListEvent) => setReduceMotion(event.matches);
    media.addEventListener("change", onChange);

    const node = rail.current;
    let observer: IntersectionObserver | null = null;
    let raf1 = 0;
    let raf2 = 0;

    const revealCards = () => {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setCardsRevealed(true));
      });
    };

    const checkRect = () => {
      if (!node) return;
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
        revealCards();
      }
    };

    if (node) {
      checkRect();
      observer = new IntersectionObserver(
        (entries) => {
          const isIn = Boolean(entries[0]?.isIntersecting);
          setVisible(isIn);
          if (isIn) revealCards();
        },
        { threshold: 0.01, rootMargin: "40px 0px -10px 0px" }
      );
      observer.observe(node);
      window.addEventListener("scroll", checkRect, { passive: true });
    }

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      media.removeEventListener("change", onChange);
      observer?.disconnect();
      window.removeEventListener("scroll", checkRect);
    };
  }, []);

  useEffect(() => {
    if (!visible || paused || reduceMotion || services.length < 2) return;
    const timer = window.setInterval(() => {
      const track = rail.current;
      const hovering =
        track?.matches(":hover") && window.matchMedia("(hover: hover)").matches;
      if (!document.hidden && track && !hovering && !track.matches(":focus-within")) {
        moveServices(track, 1, false);
      }
    }, 4000);
    return () => window.clearInterval(timer);
  }, [visible, paused, reduceMotion, services.length]);

  function navigate(direction: -1 | 1) {
    setPaused(true);
    if (rail.current) moveServices(rail.current, direction, reduceMotion);
  }

  if (services.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#222326] p-8 text-sm text-stone-300">
        No services published yet. Add services in the Admin Dashboard.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p
          className={`text-sm ${
            lightSurface ? "text-neutral-700" : "text-stone-300"
          }`}
        >
          {services.length.toString().padStart(2, "0")} services
        </p>
        <div className="flex items-center gap-2">
          {!reduceMotion && (
            <button
              type="button"
              className={`min-h-11 rounded-lg px-3 text-sm font-medium ${
                lightSurface
                  ? "text-neutral-800 hover:bg-[#dedbd5]"
                  : "text-stone-200 hover:bg-white/10"
              }`}
              onClick={() => setPaused((value) => !value)}
              aria-controls="service-slides"
            >
              {paused ? "Play slideshow" : "Pause slideshow"}
            </button>
          )}
          {([-1, 1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              className={`hidden size-11 place-items-center rounded-lg transition-colors hover:bg-[#bc1520] hover:text-white md:grid ${
                lightSurface
                  ? "bg-[#dedbd5] text-[#222326]"
                  : "bg-[#2a2b2e] text-white"
              }`}
              onClick={() => navigate(direction)}
              aria-label={direction === -1 ? "Previous service" : "Next service"}
              aria-controls="service-slides"
            >
              <Arrow
                className={`size-4 ${direction === -1 ? "-rotate-135" : "rotate-45"}`}
              />
            </button>
          ))}
        </div>
      </div>

      <div
        ref={rail}
        id="service-slides"
        role="region"
        aria-label="Detailing service cards"
        tabIndex={0}
        onTouchStart={() => setPaused(true)}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            navigate(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
        className="service-rail relative -mb-12 mx-[calc(50%-50vw)] flex snap-x snap-mandatory gap-3 overflow-x-auto px-[clamp(1rem,4.5vw,4.5rem)] pt-3 pb-14 md:mx-0 md:px-0"
      >
        {services.map((service, index) => {
          const copy = getLocalizedServiceBoxText(service, language);
          return (
            <div
              key={service.id}
              style={{
                transitionDelay: cardsRevealed
                  ? `${Math.min(index, 8) * 140}ms`
                  : "0ms",
              }}
              className={`flex w-[calc(100vw-clamp(2rem,9vw,9rem))] shrink-0 snap-center transform-gpu transition-[transform,opacity] duration-[750ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transform-none motion-reduce:opacity-100 md:w-[min(84%,19rem)] md:snap-start lg:w-[20rem] ${
                cardsRevealed
                  ? "translate-y-0 scale-100 opacity-100"
                  : "translate-y-14 scale-[0.92] opacity-0"
              }`}
            >
              <Link
                href={`/services/${service.slug}`}
                className="service-card-sweep group flex w-full flex-col overflow-hidden rounded-xl bg-[#222326] text-white"
              >
                <div className="relative z-10 aspect-[1.05] overflow-hidden bg-[#29292c]">
                  <StudioImage
                    src={service.image_url}
                    alt={service.title}
                    className="size-full object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 grid size-9 place-items-center rounded-md bg-black/85 text-xs font-semibold text-white">
                    {service.number}
                  </span>
                </div>
                <div
                  className="relative z-10 flex grow flex-col items-start p-5"
                  lang={language}
                >
                  <span className="text-xs font-semibold tracking-wide text-[#ff9297] transition-colors duration-300 group-hover:text-white/95">
                    {copy.tag}
                  </span>
                  <h3 className="mt-2 text-2xl leading-[1.08] tracking-[-0.04em] transition-colors duration-300 group-hover:text-white">
                    {copy.title}
                  </h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-300 transition-colors duration-300 group-hover:text-white/90">
                    {copy.description}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-[#ff9297] transition-colors duration-300 group-hover:text-white">
                    {copy.exploreLabel} <Arrow className="size-3.5" />
                  </span>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
