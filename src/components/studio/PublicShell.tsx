import type { ReactNode } from "react";
import { SiteHeader } from "@/components/studio/SiteHeader";
import { SiteFooter } from "@/components/studio/SiteFooter";
import { FloatingWhatsAppButton } from "@/components/studio/FloatingWhatsAppButton";
import { ServiceLanguageProvider } from "@/components/studio/ServiceLanguageContext";
import type { PublicSiteData } from "@/types/cms";

export function PublicShell({
  site,
  children,
  flushFooter = false,
}: {
  site: PublicSiteData;
  children: ReactNode;
  flushFooter?: boolean;
}) {
  const businessName =
    site.settings?.business_name ||
    site.settings?.studio_name ||
    "Dudes Car Detailing Mafia";

  return (
    <ServiceLanguageProvider>
      <div className="studio-page min-h-dvh overflow-x-clip selection:bg-[#bc1520] selection:text-white">
        <SiteHeader
          logoUrl={site.settings?.logo_url || "/dcdm-logo.webp"}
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
