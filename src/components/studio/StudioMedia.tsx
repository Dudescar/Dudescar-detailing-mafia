"use client";

import Link from "next/link";
import { useState } from "react";

const LOCAL_PUBLIC_ASSET_RE =
  /^\/(?:dcdm-logo\.(?:png|webp)|studio-silver\.webp|studio-car\.png|detailing-process\.png|hero-car\.png|car-care-logo\.png)$/i;

function resolveMediaSrc(raw: string, maxWidth = 1400): string {
  if (!raw) return raw;
  // Append a cache-busting revision to local root assets so browsers that cached
  // earlier builds immediately fetch the updated binary images.
  if (LOCAL_PUBLIC_ASSET_RE.test(raw)) {
    return `${raw}?v=2`;
  }
  if (
    raw.includes("res.cloudinary.com") &&
    raw.includes("/image/upload/") &&
    !raw.includes("/image/upload/f_") &&
    !raw.includes("/image/upload/q_")
  ) {
    return raw.replace(
      "/image/upload/",
      `/image/upload/f_auto,q_auto,w_${maxWidth},c_limit/`
    );
  }
  return raw;
}

export function StudioImage({
  src,
  alt,
  className,
  eager = false,
  maxWidth = 1400,
}: {
  src: string;
  alt: string;
  className: string;
  eager?: boolean;
  maxWidth?: number;
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveMediaSrc(src, maxWidth);

  if (failed || !resolvedSrc) {
    return (
      <div
        className={`${className} grid place-items-center bg-[#29292c] text-sm text-stone-300`}
      >
        {alt || "Studio photo unavailable"}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding={eager ? "sync" : "async"}
      onError={() => setFailed(true)}
    />
  );
}

export function BrandLogo({
  src = "",
  studioName = "Dudes Car Detailing Mafia",
  href = "/",
  footer = false,
}: {
  src?: string;
  studioName?: string;
  href?: string;
  footer?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveMediaSrc(src, 400);

  return (
    <Link
      href={href}
      className="inline-flex min-h-11 shrink-0 items-center"
      aria-label={`${studioName} home`}
    >
      {failed || !resolvedSrc ? (
        <span className="text-xl font-semibold text-white">{studioName}</span>
      ) : (
        <img
          src={resolvedSrc}
          alt=""
          className={footer ? "h-16 w-auto md:h-20" : "h-12 w-auto md:h-14"}
          onError={() => setFailed(true)}
        />
      )}
    </Link>
  );
}
