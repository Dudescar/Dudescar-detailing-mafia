"use client";

import { useMemo, useState } from "react";
import { X, Play } from "lucide-react";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { StudioImage } from "@/components/studio/StudioMedia";
import type { GalleryCategory, GalleryItem, ServiceItem } from "@/types/cms";

export function GalleryGrid({
  items,
  categories,
  services,
}: {
  items: GalleryItem[];
  categories: GalleryCategory[];
  services: ServiceItem[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const serviceMap = useMemo(
    () => new Map(services.map((s) => [s.id, s.title])),
    [services]
  );

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return items;
    return items.filter((item) => item.category_id === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <div>
      {categories.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`min-h-10 rounded-lg px-4 text-xs font-semibold uppercase tracking-wider transition-colors ${
              selectedCategory === "all"
                ? "bg-[#bc1520] text-white"
                : "bg-[#222326] text-stone-300 hover:bg-[#2c2d31] hover:text-white"
            }`}
          >
            All ({items.length})
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(category.id)}
              className={`min-h-10 rounded-lg px-4 text-xs font-semibold uppercase tracking-wider transition-colors ${
                selectedCategory === category.id
                  ? "bg-[#bc1520] text-white"
                  : "bg-[#222326] text-stone-300 hover:bg-[#2c2d31] hover:text-white"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#222326] p-10 text-center text-sm text-stone-300">
          No gallery items found in this category yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, index) => (
            <ScrollReveal
              key={item.id}
              variant="card"
              delay={Math.min(index, 5) * 0.07}
              className="flex"
            >
              <button
                type="button"
                onClick={() => setActiveItem(item)}
                className="group flex w-full flex-col overflow-hidden rounded-xl bg-[#222326] text-left transition-transform duration-300 hover:-translate-y-1"
              >
              <div className="relative aspect-[1.45] overflow-hidden bg-[#29292c]">
                {item.media_type === "video" ? (
                  <>
                    <video
                      src={item.image_url}
                      poster={
                        item.image_url.includes("res.cloudinary.com")
                          ? item.image_url
                              .replace(
                                "/video/upload/",
                                "/video/upload/so_0,f_jpg,q_auto,w_800/"
                              )
                              .replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, ".jpg$2")
                          : undefined
                      }
                      muted
                      playsInline
                      preload="none"
                      className="size-full object-cover"
                    />
                    <span className="absolute inset-0 grid place-items-center bg-black/35">
                      <span className="grid size-12 place-items-center rounded-full bg-[#bc1520] text-white shadow-lg">
                        <Play className="size-5 fill-current pl-0.5" />
                      </span>
                    </span>
                  </>
                ) : (
                  <StudioImage
                    src={item.image_url}
                    alt={item.alt_text || item.caption}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-medium text-white group-hover:text-[#ff9297]">
                    {item.caption}
                  </h3>
                  <span className="text-xs font-semibold text-[#ff9297]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                {item.description && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-stone-400">
                    {item.description}
                  </p>
                )}
                {item.service_id && serviceMap.get(item.service_id) && (
                  <span className="mt-3 inline-block rounded-md bg-white/5 px-2.5 py-1 text-[11px] font-medium text-stone-300">
                    {serviceMap.get(item.service_id)}
                  </span>
                )}
              </div>
              </button>
            </ScrollReveal>
          ))}
        </div>
      )}

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.caption}
          onClick={() => setActiveItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-[#1e1f21]"
          >
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Close preview"
              className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-lg bg-black/75 text-white hover:bg-[#bc1520]"
            >
              <X className="size-5" />
            </button>
            <div className="max-h-[72dvh] bg-black">
              {activeItem.media_type === "video" ? (
                <video
                  src={activeItem.image_url}
                  controls
                  autoPlay
                  playsInline
                  className="mx-auto max-h-[72dvh] w-full object-contain"
                />
              ) : (
                <img
                  src={activeItem.image_url}
                  alt={activeItem.alt_text || activeItem.caption}
                  className="mx-auto max-h-[72dvh] w-full object-contain"
                />
              )}
            </div>
            <div className="p-5">
              <h3 className="text-lg font-medium text-white">
                {activeItem.caption}
              </h3>
              {activeItem.description && (
                <p className="mt-1 text-sm text-stone-300">
                  {activeItem.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
