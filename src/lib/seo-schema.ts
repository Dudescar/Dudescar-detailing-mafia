import { getCentralBusinessInfo, SITE_URL } from "@/lib/business-info";
import type { PublicSiteData, ServiceItem } from "@/types/cms";

export function toAbsoluteUrl(raw?: string | null): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `${SITE_URL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export function buildLocalBusinessSchema(site: PublicSiteData) {
  const info = getCentralBusinessInfo(site.settings);
  const logoUrl = toAbsoluteUrl(site.settings?.logo_url) || `${SITE_URL}/dcdm-logo.png`;
  const heroImageUrl =
    toAbsoluteUrl(site.hero?.desktop_image_url) ||
    toAbsoluteUrl(site.settings?.about_image_url) ||
    `${SITE_URL}/studio-car.png`;

  const address: Record<string, string> = {
    "@type": "PostalAddress",
    streetAddress: info.streetAddress,
    addressLocality: info.area,
    addressRegion: `${info.district}, ${info.state}`,
    addressCountry: info.country,
  };
  if (info.pinCode) {
    address.postalCode = info.pinCode;
  }

  const phones = [info.whatsappNumber, info.secondaryPhone].filter(Boolean);
  const sameAs = [info.instagramUrl, info.facebookUrl, info.youtubeUrl].filter(
    Boolean
  );

  return {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    "@id": `${SITE_URL}/#autorepair`,
    name: info.businessName,
    url: SITE_URL,
    logo: logoUrl,
    image: heroImageUrl,
    description:
      site.settings?.footer_description ||
      "Professional car and bike detailing studio in Rajakkad (NR City), Idukki, Kerala.",
    ...(phones[0] ? { telephone: phones[0] } : {}),
    ...(phones.length > 1
      ? {
          contactPoint: phones.map((tel, idx) => ({
            "@type": "ContactPoint",
            telephone: tel,
            contactType: idx === 0 ? "customer service" : "reservations",
            areaServed: info.country,
            availableLanguage: ["English", "Malayalam"],
          })),
        }
      : {}),
    ...(info.email ? { email: info.email } : {}),
    address,
    ...(info.googleMapsUrl ? { hasMap: info.googleMapsUrl } : {}),
    ...(info.openingHours ? { openingHours: info.openingHours } : {}),
    areaServed: [
      { "@type": "AdministrativeArea", name: info.district },
      { "@type": "State", name: info.state },
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildWebSiteSchema(site: PublicSiteData) {
  const info = getCentralBusinessInfo(site.settings);
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: info.businessName,
    inLanguage: "en-IN",
    publisher: {
      "@id": `${SITE_URL}/#autorepair`,
    },
  };
}

export function buildWebPageSchema({
  path,
  title,
  description,
  inLanguage = "en-IN",
}: {
  path: string;
  title: string;
  description: string;
  inLanguage?: string;
}) {
  const url = `${SITE_URL}${path === "/" ? "" : path}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage,
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function buildServiceSchema(
  service: ServiceItem,
  site: PublicSiteData,
  override?: { title?: string; description?: string; path?: string }
) {
  const info = getCentralBusinessInfo(site.settings);
  const serviceUrl = `${SITE_URL}${override?.path || `/services/${service.slug}`}`;
  const imageUrl = toAbsoluteUrl(service.image_url);

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${serviceUrl}#service`,
    name: override?.title || service.title,
    serviceType: service.title,
    description:
      override?.description ||
      service.seo_description ||
      service.full_description ||
      service.description,
    url: serviceUrl,
    ...(imageUrl ? { image: imageUrl } : {}),
    provider: {
      "@id": `${SITE_URL}/#autorepair`,
    },
    areaServed: [
      { "@type": "AdministrativeArea", name: info.district },
      { "@type": "State", name: info.state },
    ],
  };
}

const MALAYALAM_SERVICE_SEO: Record<string, { title: string; description: string }> = {
  "paint-protection-film": {
    title: "പെയിന്റ് പ്രൊട്ടക്ഷൻ ഫിലിം (PPF) — രാജാക്കാട്, ഇടുക്കി",
    description:
      "കല്ലുകൾ തട്ടിയുണ്ടാകുന്ന പാടുകൾ, പോറലുകൾ എന്നിവയിൽ നിന്ന് കാർ പെയിന്റിനെ സംരക്ഷിക്കുന്ന ടി.പി.യു പെയിന്റ് പ്രൊട്ടക്ഷൻ ഫിലിം. ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ, രാജാക്കാട്, ഇടുക്കി.",
  },
  "ceramic-coating": {
    title: "സെറാമിക് കോട്ടിംഗ് — രാജാക്കാട്, ഇടുക്കി",
    description:
      "കണ്ണാടി പോലെയുള്ള തിളക്കവും വെള്ളവും ചെളിയും അകറ്റുന്ന ദീർഘകാല സംരക്ഷണവും നൽകുന്ന സെറാമിക് കോട്ടിംഗ്. ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ, ഇടുക്കി.",
  },
  "nano-diamond-ceramic": {
    title: "നാനോ ഡയമണ്ട് സെറാമിക് കോട്ടിംഗ് — രാജാക്കാട്, ഇടുക്കി",
    description:
      "അസാധാരണമായ വ്യക്തതയും പോറൽ പ്രതിരോധവും നൽകുന്ന നാനോ ഡയമണ്ട് സെറാമിക് കോട്ടിംഗ്. ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ, ഇടുക്കി.",
  },
  "graphene-coating": {
    title: "ഗ്രാഫീൻ കോട്ടിംഗ് — രാജാക്കാട്, ഇടുക്കി",
    description:
      "ചൂട് കുറയ്ക്കുകയും വെള്ളപ്പാടുകൾ തടയുകയും ചെയ്യുന്ന മികച്ച ഗ്രാഫീൻ കോട്ടിംഗ്. ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ, രാജാക്കാട്, ഇടുക്കി.",
  },
  "borophene-coating": {
    title: "ബോറോഫീൻ കോട്ടിംഗ് — രാജാക്കാട്, ഇടുക്കി",
    description:
      "അതികഠിനമായ സാഹചര്യങ്ങളിലും ദീർഘകാല ഈട് നൽകുന്ന ആധുനിക ബോറോഫീൻ കോട്ടിംഗ്. ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ, ഇടുക്കി.",
  },
  "sunfilm-tinting": {
    title: "സൺഫിലിം ടിന്റിംഗ് — രാജാക്കാട്, ഇടുക്കി",
    description:
      "ചൂടും യു.വി രശ്മികളും തടയുന്ന പ്രീമിയം സൺഫിലിം ടിന്റിംഗ്. ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ, രാജാക്കാട്, ഇടുക്കി.",
  },
  "premium-accessories": {
    title: "പ്രീമിയം ആക്സസറികൾ — രാജാക്കാട്, ഇടുക്കി",
    description:
      "വാഹനങ്ങൾക്ക് മികച്ച സൗകര്യവും ഭംഗിയും നൽകുന്ന പ്രീമിയം കാർ ആക്സസറികൾ. ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ, ഇടുക്കി.",
  },
  "custom-paint-jobs": {
    title: "കസ്റ്റം പെയിന്റ് ജോബുകൾ — രാജാക്കാട്, ഇടുക്കി",
    description:
      "കൃത്യമായ കളർ മാച്ചിംഗും ഷോറൂം ഫിനിഷും നൽകുന്ന കസ്റ്റം പെയിന്റ് ജോബുകൾ. ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ, ഇടുക്കി.",
  },
  "underbody-protection": {
    title: "അണ്ടർബോഡി പ്രൊട്ടക്ഷൻ — രാജാക്കാട്, ഇടുക്കി",
    description:
      "കേരളത്തിലെ മഴയ്ക്കും റോഡ് സാഹചര്യങ്ങൾക്കും അനുയോജ്യമായ തുരുമ്പ് പ്രതിരോധ അണ്ടർബോഡി കോട്ടിംഗ്. ഡ്യൂഡ്സ് കാർ ഡീറ്റെയ്ലിംഗ് മാഫിയ, ഇടുക്കി.",
  },
};

export function getMalayalamServiceSeo(
  slug: string,
  fallbackTitle: string,
  fallbackDescription: string
) {
  return (
    MALAYALAM_SERVICE_SEO[slug] ?? {
      title: `${fallbackTitle} — രാജാക്കാട്, ഇടുക്കി`,
      description: fallbackDescription,
    }
  );
}
