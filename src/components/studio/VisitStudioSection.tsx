import Link from "next/link";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { StudioImage } from "@/components/studio/StudioMedia";
import type { SiteSettings } from "@/types/cms";

interface VisitStudioSectionProps {
  settings: SiteSettings;
  whatsappUrl?: string | null;
  surface?: "cream" | "black" | "white";
}

export function VisitStudioSection({
  settings,
  whatsappUrl,
  surface = "cream",
}: VisitStudioSectionProps) {
  const indexLabel =
    (settings.contact_index ?? "").replace(/^\d+\s*\/\s*/, "") || "Visit the studio";
  const visitLine =
    [
      settings.business_address || settings.studio_location,
      settings.opening_hours || settings.studio_hours,
    ]
      .filter(Boolean)
      .join(" · ") || settings.contact_hours;

  return (
    <section
      id="contact"
      className={`w-full py-8 sm:py-12 ${
        surface === "black"
          ? "bg-[#000000]"
          : surface === "white"
            ? "bg-white"
            : "bg-[#eeece8]"
      }`}
      aria-labelledby="contact-title"
    >
      <ScrollReveal>
        <div className="studio-shell">
          <div className="grid overflow-hidden rounded-xl bg-[#bc1520] sm:grid-cols-2">
            <div className="p-6 text-center sm:p-9 sm:text-left lg:p-12">
              <p className="section-index !text-white">{indexLabel}</p>
              <h2
                id="contact-title"
                className="display-title mx-auto mt-4 max-w-[15ch] text-white sm:mx-0"
              >
                {settings.contact_title || "Ready for a better finish?"}
              </h2>
              {visitLine && (
                <p className="mt-4 text-sm leading-6 text-white">{visitLine}</p>
              )}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:inline-grid sm:auto-cols-fr sm:grid-flow-col">
                <Link
                  href="/contact"
                  className="studio-button studio-button-light min-h-[46px] w-full justify-center whitespace-nowrap"
                >
                  {settings.contact_cta_text || "Book a consultation"}
                </Link>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-black/20 px-4 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-black/35"
                  >
                    WhatsApp Studio
                  </a>
                )}
              </div>
            </div>
            <div className="relative min-h-48 bg-[#232426]">
              {settings.contact_image_url && (
                <StudioImage
                  src={settings.contact_image_url}
                  alt=""
                  className="absolute inset-0 size-full object-cover"
                />
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
