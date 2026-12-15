import type { ReactNode } from "react";
import { SiteHeader } from "@/components/studio/SiteHeader";
import { SiteFooter } from "@/components/studio/SiteFooter";
import { FloatingWhatsAppButton } from "@/components/studio/FloatingWhatsAppButton";
import {
  ServiceLanguageProvider,
  type ServiceLanguage,
} from "@/components/studio/ServiceLanguageContext";
import type { PublicSiteData } from "@/types/cms";

export function PublicShell({
  site,
  children,
  flushFooter = false,
  initialLanguage = "en",
}: {
  site: PublicSiteData;
  children: ReactNode;
  flushFooter?: boolean;
  initialLanguage?: ServiceLanguage;
}) {
  const businessName =
    site.settings?.business_name ||
    site.settings?.studio_name ||
    "Dudes Car Detailing Mafia";

  return (
    <ServiceLanguageProvider initialLanguage={initialLanguage}>
      <div className="studio-page min-h-dvh overflow-x-clip selection:bg-[#bc1520] selection:text-white">
        <SiteHeader
          logoUrl={site.settings?.logo_url || ""}
          businessName={businessName}
          services={site.services}
        />

        <main>{children}</main>

        <SiteFooter
          settings={site.settings}
          services={site.services}
          flushTop={flushFooter}
        />

        <FloatingWhatsAppButton
          whatsappNumber={site.settings?.whatsapp_number}
          businessName={businessName}
        />
      </div>
    </ServiceLanguageProvider>
  );
}
