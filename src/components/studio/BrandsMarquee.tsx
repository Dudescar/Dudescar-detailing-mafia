"use client";

import { useState } from "react";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import type { BrandItem } from "@/types/cms";

function BrandMark({
  name,
  logoUrl,
  dark = false,
}: {
  name: string;
  logoUrl: string;
  dark?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex w-36 flex-col items-center justify-end gap-3 px-3 sm:w-44">
      {!failed && logoUrl && (
        <img
          src={logoUrl}
          alt=""
          className={`h-12 w-20 object-contain md:h-16 md:w-24 ${
            dark ? "brightness-0 invert" : ""
          }`}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
      <span
        className={`text-center text-sm font-medium ${
          dark ? "text-stone-300" : "text-neutral-800"
        }`}
      >
        {name}
      </span>
    </div>
  );
}

function SplitIndexLabel({
  text = "",
  light = false,
}: {
  text?: string | null;
  light?: boolean;
}) {
  const safe = (text ?? "").replace(/^\d+\s*\/\s*/, "");
  const slashIndex = safe.indexOf("/");
  if (slashIndex === -1) {
    return (
      <p className={`section-index ${light ? "light-index" : ""}`}>{safe}</p>
    );
  }
  const prefix = safe.slice(0, slashIndex + 1);
  const rest = safe.slice(slashIndex + 1);
  return (
    <p className={`section-index ${light ? "light-index" : ""}`}>
      <span>{prefix}</span>
      {rest}
    </p>
  );
}

export function BrandsMarquee({
  indexLabel,
  title,
  brands,
  surface = "cream",
}: {
  indexLabel: string;
  title: string;
  description?: string;
  brands: BrandItem[];
  surface?: "cream" | "white" | "black";
}) {
  const isDark = surface === "black";

  return (
    <section
      className={`w-full overflow-hidden py-8 sm:py-12 ${
        surface === "black"
          ? "bg-[#000000] text-white"
          : surface === "white"
            ? "bg-white text-[#222326]"
            : "bg-[#eeece8] text-[#222326]"
      }`}
      aria-labelledby="brands-title"
    >
      <ScrollReveal>
        <div className="studio-shell mb-5 text-center sm:mb-8">
          <SplitIndexLabel text={indexLabel} light={!isDark} />
          <h2
            id="brands-title"
            className="mt-2 text-2xl font-medium tracking-[-0.04em] sm:text-3xl md:text-4xl"
          >
            {title}
          </h2>
        </div>
        <div id="brand-logos" className="marquee w-full overflow-hidden pt-4 pb-6">
          <div className="marquee-track flex w-max">
            <div className="marquee-group flex">
              {brands.map((brand) => (
                <BrandMark
                  key={brand.id}
                  name={brand.name}
                  logoUrl={brand.logo_url}
                  dark={isDark}
                />
              ))}
            </div>
            <div className="marquee-group marquee-clone flex" aria-hidden="true">
              {brands.map((brand) => (
                <BrandMark
                  key={`${brand.id}-clone`}
                  name={brand.name}
                  logoUrl={brand.logo_url}
                  dark={isDark}
                />
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
