import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { StudioImage } from "@/components/studio/StudioMedia";

interface PageHeroBannerProps {
  imageUrl?: string | null;
  title: string;
  alt?: string;
}

export function PageHeroBanner({ imageUrl, title, alt }: PageHeroBannerProps) {
  const cleanUrl = imageUrl?.trim();
  if (!cleanUrl) return null;

  return (
    <section className="relative flex min-h-[14rem] w-full items-end overflow-hidden bg-[#000000] sm:min-h-[18rem] md:min-h-[22rem]">
      <StudioImage
        src={cleanUrl}
        alt={alt?.trim() || title}
        eager
        className="absolute inset-0 size-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/20"
      />
      <div className="studio-shell relative z-10 py-8 sm:py-12">
        <ScrollReveal>
          <h1 className="hero-title text-3xl text-[#f5f3ef] sm:text-4xl md:text-5xl">
            {title}
          </h1>
        </ScrollReveal>
      </div>
    </section>
  );
}

