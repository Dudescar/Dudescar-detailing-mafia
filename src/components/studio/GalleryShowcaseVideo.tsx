"use client";

import { useEffect, useRef, useState } from "react";
import { cacheVideoInBackground, getCachedVideoSrc } from "@/lib/video-cache";

function getVideoSources(rawUrl: string) {
  const isCloudinary = rawUrl.includes("res.cloudinary.com");
  const videoUrl =
    isCloudinary && !rawUrl.includes("/video/upload/f_")
      ? rawUrl.replace("/video/upload/", "/video/upload/f_auto,q_auto/")
      : rawUrl;

  const posterUrl = isCloudinary
    ? rawUrl
        .replace("/video/upload/", "/video/upload/so_0,f_jpg,q_auto,w_900/")
        .replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, ".jpg$2")
    : undefined;

  return { videoUrl, posterUrl };
}

export function GalleryShowcaseVideo({
  src,
  aspectClass,
}: {
  src: string;
  aspectClass: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(undefined);

  const { videoUrl, posterUrl } = getVideoSources(src);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        setInView(visible);
        if (visible) {
          setShouldLoad(true);
        }
      },
      { threshold: 0.12, rootMargin: "120px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Resolve cached local copy from Cache Storage + localStorage registry once in view
  useEffect(() => {
    if (!shouldLoad) return;
    let cancelled = false;

    getCachedVideoSrc(videoUrl).then((cachedOrCdn) => {
      if (!cancelled) {
        setResolvedSrc(cachedOrCdn);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [shouldLoad, videoUrl]);

  // Play only while visible in viewport and tab active (works on both desktop & mobile)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !resolvedSrc) return;

    video.muted = true;
    video.defaultMuted = true;

    const syncPlayback = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (inView && !document.hidden) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [inView, resolvedSrc]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#18191b] ${aspectClass}`}
    >
      {posterUrl && (
        <img
          src={posterUrl}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      )}

      <video
        ref={videoRef}
        src={resolvedSrc}
        poster={posterUrl}
        muted
        loop
        playsInline
        preload={resolvedSrc ? "metadata" : "none"}
        onCanPlay={() => {
          cacheVideoInBackground(videoUrl);
          if (
            inView &&
            !document.hidden &&
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ) {
            videoRef.current?.play().catch(() => {});
          }
        }}
        className="relative z-10 size-full object-cover"
      />
    </div>
  );
}
