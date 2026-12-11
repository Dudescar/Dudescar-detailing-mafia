"use client";

import Link from "next/link";
import { useState } from "react";

export function StudioImage({
  src,
  alt,
  className,
  eager = false,
}: {
  src: string;
  alt: string;
  className: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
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
      src={src}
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
  src = "/dcdm-logo.webp",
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

  return (
    <Link
      href={href}
      className="inline-flex min-h-11 shrink-0 items-center"
      aria-label={`${studioName} home`}
    >
      {failed || !src ? (
        <span className="text-xl font-semibold text-white">{studioName}</span>
      ) : (
        <img
          src={src}
          alt=""
          className={footer ? "h-14 w-auto md:h-20" : "h-12 w-auto md:h-14"}
          onError={() => setFailed(true)}
        />
      )}
    </Link>
  );
}
