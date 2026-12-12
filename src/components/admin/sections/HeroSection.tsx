"use client";

import { useEffect, useRef, useState } from "react";
import { Film, ImageIcon, Monitor, Pause, Play, Save, Smartphone } from "lucide-react";
import { Field, PanelCard, type AdminApiFn } from "@/components/admin/AdminPrimitives";
import { MediaUploader } from "@/components/admin/MediaUploader";
import type { HeroContent } from "@/types/cms";

export function HeroSection({
  hero,
  setHero,
  apiRequest,
  busyKey,
  onError,
}: {
  hero: HeroContent;
  setHero: React.Dispatch<React.SetStateAction<HeroContent>>;
  apiRequest: AdminApiFn;
  busyKey: string | null;
  onError: (msg: string) => void;
}) {
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setPreviewPlaying(false);
    if (previewVideoRef.current) {
      previewVideoRef.current.pause();
      previewVideoRef.current.currentTime = 0;
    }
  }, [previewMode, hero.desktop_video_url, hero.mobile_video_url, hero.media_type]);

  function togglePreviewVideo() {
    const el = previewVideoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }

  function update<K extends keyof HeroContent>(key: K, value: HeroContent[K]) {
    setHero((prev) => ({ ...prev, [key]: value }));
  }

  async function persistHero(nextHero: HeroContent, message: string) {
    setHero(nextHero);
    await apiRequest(
      "PUT",
      { table: "hero_content", id: 1, data: nextHero },
      "save-hero",
      message
    );
  }

  async function saveHero() {
    await persistHero(hero, "Hero banner saved and live site refreshed.");
  }

  const previewIsVideo =
    hero.media_enabled &&
    hero.media_type === "video" &&
    (previewMode === "mobile"
      ? Boolean(hero.mobile_video_url)
      : Boolean(hero.desktop_video_url));

  const previewMediaUrl = previewIsVideo
    ? previewMode === "mobile"
      ? hero.mobile_video_url
      : hero.desktop_video_url
    : previewMode === "desktop"
      ? hero.desktop_image_url || hero.mobile_image_url
      : hero.mobile_image_url || hero.desktop_image_url;

  return (
    <div className="space-y-6">
      <PanelCard
        title="Hero Banner Content & Media"
        subtitle="Use Images Only for photos, or Video Mode for independent Desktop & Mobile (9:16) hero videos."
        action={
          <button
            type="button"
            disabled={busyKey === "save-hero"}
            onClick={saveHero}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#bc1520] px-4 text-xs font-semibold text-white hover:bg-[#9f1420] disabled:opacity-50"
          >
            <Save className="size-3.5" />
            {busyKey === "save-hero" ? "Saving..." : "Save Hero Banner"}
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Heading Line 1"
            value={hero.heading_line1}
            onChange={(v) => update("heading_line1", v)}
          />
          <Field
            label="Heading Line 2 (Accent)"
            value={hero.heading_line2}
            onChange={(v) => update("heading_line2", v)}
          />
          <div className="sm:col-span-2">
            <Field
              label="Description"
              textarea
              value={hero.description}
              onChange={(v) => update("description", v)}
            />
          </div>
          <Field
            label="CTA Button Text"
            value={hero.cta_text}
            onChange={(v) => update("cta_text", v)}
          />
          <Field
            label="CTA Destination URL"
            value={hero.cta_href}
            placeholder="/services"
            onChange={(v) => update("cta_href", v)}
          />

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-stone-300">
              Active Hero Media Mode
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => update("media_type", "image")}
                className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border text-xs font-semibold transition-colors ${
                  hero.media_type === "image"
                    ? "border-[#bc1520] bg-[#bc1520] text-white"
                    : "border-white/10 bg-[#151618] text-stone-300 hover:text-white"
                }`}
              >
                <ImageIcon className="size-3.5" /> Images Only
              </button>
              <button
                type="button"
                onClick={() => update("media_type", "video")}
                className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border text-xs font-semibold transition-colors ${
                  hero.media_type === "video"
                    ? "border-[#bc1520] bg-[#bc1520] text-white"
                    : "border-white/10 bg-[#151618] text-stone-300 hover:text-white"
                }`}
              >
                <Film className="size-3.5" /> Video Mode
              </button>
            </div>
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2.5 text-sm text-stone-200">
              <input
                type="checkbox"
                checked={hero.media_enabled}
                onChange={(e) => update("media_enabled", e.target.checked)}
                className="size-4 accent-[#bc1520]"
              />
              Enable Hero Background Media
            </label>
          </div>

          <div className="sm:col-span-2">
            <Field
              label="Accessible Media Alt Text"
              value={hero.image_alt}
              onChange={(v) => update("image_alt", v)}
            />
          </div>
        </div>

        <div className="mt-6 grid gap-5 border-t border-white/10 pt-5 lg:grid-cols-2">
          <div className="space-y-5">
            <MediaUploader
              label="Desktop Hero Image (1920px recommended)"
              url={hero.desktop_image_url}
              publicId={hero.desktop_image_public_id}
              folder="hero/desktop"
              maxDimension={1920}
              onError={onError}
              onChange={({ url, publicId }) =>
                setHero((prev) => ({
                  ...prev,
                  desktop_image_url: url,
                  desktop_image_public_id: publicId,
                  media_type: url ? "image" : prev.media_type,
                }))
              }
              onCommit={({ url, publicId }) =>
                persistHero(
                  {
                    ...hero,
                    desktop_image_url: url,
                    desktop_image_public_id: publicId,
                    media_type: url ? "image" : hero.media_type,
                  },
                  "Desktop hero image saved."
                )
              }
            />
            <MediaUploader
              label="Desktop Hero Video (MP4 / WebM — Max 100 MB)"
              url={hero.desktop_video_url}
              publicId={hero.desktop_video_public_id}
              folder="hero/video-desktop"
              accept="video"
              maxVideoMb={100}
              onError={onError}
              onChange={({ url, publicId }) =>
                setHero((prev) => ({
                  ...prev,
                  desktop_video_url: url,
                  desktop_video_public_id: publicId,
                  media_type: url ? "video" : prev.media_type,
                }))
              }
              onCommit={({ url, publicId }) =>
                persistHero(
                  {
                    ...hero,
                    desktop_video_url: url,
                    desktop_video_public_id: publicId,
                    media_type: url ? "video" : hero.media_type,
                  },
                  "Desktop hero video saved."
                )
              }
            />
          </div>

          <div className="space-y-5">
            <MediaUploader
              label="Mobile Hero Image (1080px recommended)"
              url={hero.mobile_image_url}
              publicId={hero.mobile_image_public_id}
              folder="hero/mobile"
              maxDimension={1080}
              onError={onError}
              onChange={({ url, publicId }) =>
                setHero((prev) => ({
                  ...prev,
                  mobile_image_url: url,
                  mobile_image_public_id: publicId,
                  media_type: url ? "image" : prev.media_type,
                }))
              }
              onCommit={({ url, publicId }) =>
                persistHero(
                  {
                    ...hero,
                    mobile_image_url: url,
                    mobile_image_public_id: publicId,
                    media_type: url ? "image" : hero.media_type,
                  },
                  "Mobile hero image saved."
                )
              }
            />
            <MediaUploader
              label="Mobile Hero Video (9:16 Vertical — MP4 / WebM — Max 100 MB)"
              url={hero.mobile_video_url}
              publicId={hero.mobile_video_public_id}
              folder="hero/video-mobile"
              accept="video"
              maxVideoMb={100}
              onError={onError}
              onChange={({ url, publicId }) =>
                setHero((prev) => ({
                  ...prev,
                  mobile_video_url: url,
                  mobile_video_public_id: publicId,
                  media_type: url ? "video" : prev.media_type,
                }))
              }
              onCommit={({ url, publicId }) =>
                persistHero(
                  {
                    ...hero,
                    mobile_video_url: url,
                    mobile_video_public_id: publicId,
                    media_type: url ? "video" : hero.media_type,
                  },
                  "Mobile hero video saved."
                )
              }
            />
          </div>
        </div>
      </PanelCard>

      <PanelCard
        title="Studio Highlight Note Card"
        subtitle="Floating card positioned inside the hero stage."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Index Label"
            value={hero.highlight_index}
            onChange={(v) => update("highlight_index", v)}
          />
          <Field
            label="Title"
            value={hero.highlight_title}
            onChange={(v) => update("highlight_title", v)}
          />
          <div className="sm:col-span-2">
            <Field
              label="Description"
              textarea
              value={hero.highlight_description}
              onChange={(v) => update("highlight_description", v)}
            />
          </div>
          <Field
            label="CTA Text"
            value={hero.highlight_cta_text}
            onChange={(v) => update("highlight_cta_text", v)}
          />
          <Field
            label="CTA Destination"
            value={hero.highlight_cta_href}
            onChange={(v) => update("highlight_cta_href", v)}
          />
          <div className="sm:col-span-2">
            <MediaUploader
              label="Highlight Thumbnail Image"
              url={hero.highlight_image_url}
              publicId={hero.highlight_image_public_id}
              folder="hero/highlight"
              maxDimension={800}
              onError={onError}
              onChange={({ url, publicId }) =>
                setHero((prev) => ({
                  ...prev,
                  highlight_image_url: url,
                  highlight_image_public_id: publicId,
                }))
              }
              onCommit={({ url, publicId }) =>
                persistHero(
                  {
                    ...hero,
                    highlight_image_url: url,
                    highlight_image_public_id: publicId,
                  },
                  "Studio highlight thumbnail saved."
                )
              }
            />
          </div>
        </div>
      </PanelCard>

      <PanelCard
        title="Hero Live Preview"
        subtitle="Desktop preview vs Mobile (9:16 video ratio)."
        action={
          <div className="flex rounded-lg border border-white/10 bg-[#151618] p-1">
            <button
              type="button"
              onClick={() => setPreviewMode("desktop")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold ${
                previewMode === "desktop"
                  ? "bg-[#bc1520] text-white"
                  : "text-stone-400"
              }`}
            >
              <Monitor className="size-3.5" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("mobile")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold ${
                previewMode === "mobile"
                  ? "bg-[#bc1520] text-white"
                  : "text-stone-400"
              }`}
            >
              <Smartphone className="size-3.5" /> Mobile (9:16)
            </button>
          </div>
        }
      >
        <div
          className={`relative mx-auto overflow-hidden rounded-xl border border-white/10 bg-[#0e1012] ${
            previewMode === "mobile"
              ? "max-w-xs aspect-[9/16]"
              : "w-full aspect-[16/7]"
          }`}
        >
          {hero.media_enabled && previewMediaUrl ? (
            previewIsVideo ? (
              <video
                ref={previewVideoRef}
                key={previewMediaUrl}
                src={previewMediaUrl}
                muted
                loop
                playsInline
                preload="metadata"
                onPlay={() => setPreviewPlaying(true)}
                onPause={() => setPreviewPlaying(false)}
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <img
                src={previewMediaUrl}
                alt={hero.image_alt}
                className="absolute inset-0 size-full object-cover"
              />
            )
          ) : null}
          {previewIsVideo && (
            <button
              type="button"
              onClick={togglePreviewVideo}
              aria-label={previewPlaying ? "Pause hero preview video" : "Play hero preview video"}
              className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[#bc1520]"
            >
              {previewPlaying ? (
                <>
                  <Pause className="size-3.5 fill-current" /> Pause Video
                </>
              ) : (
                <>
                  <Play className="size-3.5 fill-current" /> Play Video
                </>
              )}
            </button>
          )}
          <div
            onClick={previewIsVideo ? togglePreviewVideo : undefined}
            className={`relative z-10 flex h-full flex-col ${
              previewIsVideo ? "cursor-pointer" : ""
            } ${
              previewMode === "mobile"
                ? "justify-start bg-gradient-to-b from-black/85 via-black/45 to-black/20 p-5"
                : "justify-start bg-gradient-to-r from-black/80 via-black/35 to-transparent p-7 pt-8"
            }`}
          >
            <div className="flex flex-col items-start">
              <h3
                className={`leading-none font-medium tracking-tight text-white ${
                  previewMode === "mobile" ? "text-3xl" : "text-2xl sm:text-4xl"
                }`}
              >
                {hero.heading_line1}
                {hero.heading_line2 && (
                  <>
                    <br />
                    <span className="text-[#f3c6c8]">{hero.heading_line2}</span>
                  </>
                )}
              </h3>
              {hero.description && (
                <p
                  className={`mt-3 max-w-[30ch] text-stone-200 ${
                    previewMode === "mobile" ? "text-xs leading-5" : "text-xs sm:text-sm"
                  }`}
                >
                  {hero.description}
                </p>
              )}
              {hero.cta_text && (
                <span className="mt-4 inline-flex w-fit items-center rounded-lg bg-[#bc1520] px-3.5 py-2 text-xs font-semibold text-white">
                  {hero.cta_text}
                </span>
              )}
            </div>
          </div>
        </div>
      </PanelCard>
    </div>
  );
}
