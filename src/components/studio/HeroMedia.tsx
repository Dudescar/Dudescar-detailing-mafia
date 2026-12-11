"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroContent } from "@/types/cms";
import { StudioImage } from "@/components/studio/StudioMedia";
import { cacheVideoInBackground, getCachedVideoSrc } from "@/lib/video-cache";

function optimizeCloudinaryVideoUrl(rawUrl: string): string {
  if (!rawUrl || !rawUrl.includes("res.cloudinary.com")) return rawUrl;
  if (rawUrl.includes("/video/upload/f_") || rawUrl.includes("/video/upload/q_")) {
    return rawUrl;
  }
  return rawUrl.replace("/video/upload/", "/video/upload/f_auto,q_auto/");
}

function ViewportControlledVideo({
  src,
  poster,
  label,
}: {
  src: string;
  poster?: string;
  label: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const optimizedSrc = optimizeCloudinaryVideoUrl(src);
  const [resolvedSrc, setResolvedSrc] = useState(optimizedSrc);

  useEffect(() => {
    let cancelled = false;
    getCachedVideoSrc(optimizedSrc).then((nextSrc) => {
      if (!cancelled) setResolvedSrc(nextSrc);
    });
    return () => {
      cancelled = true;
    };
  }, [optimizedSrc]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    el.muted = true;
    el.defaultMuted = true;

    let inView = true;

    const syncPlayback = () => {
      if (inView && !document.hidden) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    document.addEventListener("visibilitychange", syncPlayback);
    syncPlayback();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      el.pause();
    };
  }, [resolvedSrc]);

  return (
    <video
      ref={videoRef}
      src={resolvedSrc}
      poster={poster || undefined}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      onCanPlay={() => cacheVideoInBackground(optimizedSrc)}
      aria-label={label}
      className="size-full object-cover"
    />
  );
}

export function HeroMedia({ hero }: { hero: HeroContent }) {
  // undefined before mount ensures zero SSR/hydration mismatch; after mount,
  // only the active viewport's video element is mounted so mobile/desktop never double-download.
  const [isDesktop, setIsDesktop] = useState<boolean | undefined>(undefined);

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 900px)");
    const update = () => setIsDesktop(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  if (!hero.media_enabled) {
    return <div className="hero-photo bg-[var(--hero-media-bg,#000000)]" aria-hidden="true" />;
  }

  const desktopImg = hero.desktop_image_url || hero.mobile_image_url;
  const mobileImg = hero.mobile_image_url || hero.desktop_image_url;
  const mobileVid = hero.mobile_video_url;
  const desktopVid = hero.desktop_video_url;

  // Image mode: strictly images only, never video.
  if (hero.media_type === "image") {
    return (
      <div className="hero-photo">
        {desktopImg && (
          <StudioImage
            src={desktopImg}
            alt={hero.image_alt || "Studio hero vehicle"}
            className="hidden size-full object-cover min-[900px]:block"
            eager
          />
        )}
        {mobileImg && (
          <StudioImage
            src={mobileImg}
            alt={hero.image_alt || "Studio hero vehicle"}
            className="block size-full object-cover min-[900px]:hidden"
            eager
          />
        )}
      </div>
    );
  }

  // Before client viewport detection, render lightweight poster images so SSR/hydration match cleanly
  // without downloading both videos simultaneously.
  if (isDesktop === undefined) {
    return (
      <div className="hero-photo bg-[var(--hero-media-bg,#000000)]">
        {desktopImg && (
          <StudioImage
            src={desktopImg}
            alt={hero.image_alt || "Studio hero vehicle"}
            className="hidden size-full object-cover min-[900px]:block"
            eager
          />
        )}
        {mobileImg && (
          <StudioImage
            src={mobileImg}
            alt={hero.image_alt || "Studio hero vehicle"}
            className="block size-full object-cover min-[900px]:hidden"
            eager
          />
        )}
      </div>
    );
  }

  if (isDesktop) {
    return (
      <div className="hero-photo">
        {desktopVid ? (
          <ViewportControlledVideo
            src={desktopVid}
            poster={desktopImg || undefined}
            label={hero.image_alt || "Desktop hero background video"}
          />
        ) : (
          desktopImg && (
            <StudioImage
              src={desktopImg}
              alt={hero.image_alt || "Studio hero vehicle"}
              className="size-full object-cover"
              eager
            />
          )
        )}
      </div>
    );
  }

  return (
    <div className="hero-photo">
      {mobileVid ? (
        <ViewportControlledVideo
          src={mobileVid}
          poster={mobileImg || undefined}
          label={hero.image_alt || "Mobile hero background video"}
        />
      ) : (
        mobileImg && (
          <StudioImage
            src={mobileImg}
            alt={hero.image_alt || "Studio hero vehicle"}
            className="size-full object-cover"
            eager
          />
        )
      )}
    </div>
  );
}
