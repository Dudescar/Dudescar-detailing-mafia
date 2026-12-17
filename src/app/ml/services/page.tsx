import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/cms";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getCentralBusinessInfo } from "@/lib/business-info";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo-schema";
import { JsonLd } from "@/components/studio/JsonLd";
import { PageHeroBanner } from "@/components/studio/PageHeroBanner";
import { PublicShell } from "@/components/studio/PublicShell";
import { ScrollReveal } from "@/components/studio/ScrollReveal";
import { ServicesGridCards } from "@/components/studio/ServicesGridCards";
import { VisitStudioSection } from "@/components/studio/VisitStudioSection";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "കാർ & ബൈക്ക് ഡീറ്റെയ്ലിംഗ് സേവനങ്ങൾ — രാജാക്കാട്, ഇടുക്കി",
  description:
    "പെയിന്റ് പ്രൊട്ടക്ഷൻ ഫിലിം (PPF), സെറാമിക് കോട്ടിംഗ്, ഗ്രാഫീൻ കോട്ടിംഗ്, സൺഫിലിം ടിന്റിംഗ്, അണ്ടർബോഡി പ്രൊട്ടക്ഷൻ എന്നിവ രാജാക്കാട്, ഇടുക്കി സ്റ്റുഡിയോയിൽ ലഭ്യമാണ്.",
  alternates: {
    canonical: "/ml/services",
    languages: {
      "en-IN": "/services",
      "ml-IN": "/ml/services",
      "x-default": "/services",
    },
  },
  openGraph: {
    type: "website",
    locale: "ml_IN",
    url: "/ml/services",
    title: "കാർ & ബൈക്ക് ഡീറ്റെയ്ലിംഗ് സേവനങ്ങൾ | ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ",
    description:
      "PPF, സെറാമിക് കോട്ടിംഗ്, ഗ്രാഫീൻ കോട്ടിംഗ്, അണ്ടർബോഡി പ്രൊട്ടക്ഷൻ — രാജാക്കാട്, ഇടുക്കി.",
    images: [{ url: "/studio-car.png", alt: "ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ സേവനങ്ങൾ" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "കാർ & ബൈക്ക് ഡീറ്റെയ്ലിംഗ് സേവനങ്ങൾ | ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ",
    description:
      "PPF, സെറാമിക് കോട്ടിംഗ്, ഗ്രാഫീൻ കോട്ടിംഗ് — രാജാക്കാട്, ഇടുക്കി.",
    images: ["/studio-car.png"],
  },
};

export default async function MalayalamServicesPage() {
  const site = await getPublicSiteData();
  const { services, settings } = site;
  const info = getCentralBusinessInfo(settings);
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    `Hello ${info.businessName}, I would like to book a detailing consultation.`
  );

  return (
    <PublicShell site={site} initialLanguage="ml" flushFooter={Boolean(settings)}>
      <JsonLd
        data={[
          buildWebPageSchema({
            path: "/ml/services",
            title: "കാർ & ബൈക്ക് ഡീറ്റെയ്ലിംഗ് സേവനങ്ങൾ | ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ",
            description:
              "പെയിന്റ് പ്രൊട്ടക്ഷൻ ഫിലിം (PPF), സെറാമിക് കോട്ടിംഗ്, ഗ്രാഫീൻ കോട്ടിംഗ് എന്നിവ രാജാക്കാട്, ഇടുക്കിയിൽ.",
            inLanguage: "ml-IN",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "സേവനങ്ങൾ", path: "/ml/services" },
          ]),
        ]}
      />
      <PageHeroBanner imageUrl={settings?.services_banner_url} title="സേവനങ്ങൾ" />
      <section className="studio-shell overflow-x-clip pt-8 pb-8 md:pt-12" lang="ml">
        <div className="section-heading">
          <ScrollReveal direction="left">
            <div>
              <p className="section-index">സേവനങ്ങൾ</p>
              {settings?.services_banner_url?.trim() ? (
                <h2 className="hero-title mt-3 !text-[clamp(2rem,5.2vw,4.5rem)] !leading-[1.15]">
                  എല്ലാ വിശദാംശങ്ങളിലും കൃത്യതയും സംരക്ഷണവും.
                </h2>
              ) : (
                <h1 className="hero-title mt-3 !text-[clamp(2rem,5.2vw,4.5rem)] !leading-[1.15]">
                  എല്ലാ വിശദാംശങ്ങളിലും കൃത്യതയും സംരക്ഷണവും.
                </h1>
              )}
            </div>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <p className="max-w-[38ch] text-sm leading-6 text-stone-300">
              രാജാക്കാട് (എൻ.ആർ സിറ്റി), ഇടുക്കി സ്റ്റുഡിയോയിലെ പ്രൊഫഷണൽ കാർ &amp; ബൈക്ക് ഡീറ്റെയ്ലിംഗ് സേവനങ്ങൾ.
            </p>
          </ScrollReveal>
        </div>

        <ServicesGridCards services={services} />
      </section>

      {settings && (
        <VisitStudioSection
          settings={settings}
          whatsappUrl={whatsappUrl}
          surface="black"
        />
      )}
    </PublicShell>
  );
}
