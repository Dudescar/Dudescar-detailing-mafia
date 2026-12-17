"use client";

import { useState } from "react";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import type { BrandItem } from "@/types/cms";

function BrandMark({ name, logoUrl }: { name: string; logoUrl: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex w-36 flex-col items-center justify-end gap-3 px-3 sm:w-44">
      {!failed && logoUrl && (
        <img
          src={logoUrl}
          alt=""
          className="h-12 w-20 object-contain md:h-16 md:w-24"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
      <span className="text-center text-sm font-medium text-neutral-800">{name}</span>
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
  description,
  brands,
}: {
  indexLabel: string;
  title: string;
  description: string;
  brands: BrandItem[];
}) {
  return (
    <section className="studio-shell studio-section" aria-labelledby="brands-title">
      <ScrollReveal>
        <div className="overflow-hidden rounded-xl bg-[#eeece8] text-[#222326]">
        <div className="section-heading px-5 pt-6 sm:px-8 sm:pt-8">
          <div>
            <SplitIndexLabel text={indexLabel} light />
            <h2 id="brands-title" className="display-title mt-3">
              {title}
            </h2>
          </div>
          <p className="max-w-[30ch] text-sm leading-6 text-neutral-700">
            {description}
          </p>
        </div>
        <div id="brand-logos" className="marquee overflow-hidden pt-4 pb-8">
          <div className="marquee-track flex w-max">
            <div className="marquee-group flex">
              {brands.map((brand) => (
                <BrandMark
                  key={brand.id}
                  name={brand.name}
                  logoUrl={brand.logo_url}
                />
              ))}
            </div>
            <div className="marquee-group marquee-clone flex" aria-hidden="true">
              {brands.map((brand) => (
                <BrandMark
                  key={`${brand.id}-clone`}
                  name={brand.name}
                  logoUrl={brand.logo_url}
                />
              ))}
            </div>
          </div>
        </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
