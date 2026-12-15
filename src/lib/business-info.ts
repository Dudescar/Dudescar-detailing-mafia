import type { SiteSettings } from "@/types/cms";

export const SITE_URL = "https://www.dudescardetailingmafia.in";

export interface CentralBusinessInfo {
  businessName: string;
  streetAddress: string;
  area: string;
  district: string;
  state: string;
  country: string;
  pinCode: string;
  fullAddress: string;
  shortLocation: string;
  whatsappNumber: string;
  secondaryPhone: string;
  email: string;
  openingHours: string;
  googleMapsUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
}

export function buildTelHref(phone?: string | null): string | null {
  const cleaned = (phone ?? "").replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : null;
}

export function getCentralBusinessInfo(
  settings?: Partial<SiteSettings> | null
): CentralBusinessInfo {
  const businessName =
    settings?.business_name?.trim() ||
    settings?.studio_name?.trim() ||
    "Dudes Car Detailing Mafia";

  const area = settings?.address_area?.trim() || "Rajakkad (NR City)";
  const district = settings?.address_district?.trim() || "Idukki";
  const state = settings?.address_state?.trim() || "Kerala";
  const country = settings?.address_country?.trim() || "India";
  const pinCode = settings?.address_pin?.trim() || "";

  const rawAddress = settings?.business_address?.trim() || "";
  const composedParts = [area, district, state, pinCode, country].filter(Boolean);
  const fullAddress = rawAddress || composedParts.join(", ");
  const streetAddress = rawAddress || area;
  const shortLocation = [area, district, state].filter(Boolean).join(", ");

  return {
    businessName,
    streetAddress,
    area,
    district,
    state,
    country,
    pinCode,
    fullAddress,
    shortLocation,
    whatsappNumber: settings?.whatsapp_number?.trim() || "",
    secondaryPhone: settings?.contact_phone?.trim() || "",
    email: settings?.contact_email?.trim() || "",
    openingHours:
      settings?.opening_hours?.trim() ||
      settings?.studio_hours?.trim() ||
      "",
    googleMapsUrl: settings?.google_maps_url?.trim() || "",
    instagramUrl: settings?.instagram_url?.trim() || "",
    facebookUrl: settings?.facebook_url?.trim() || "",
    youtubeUrl: settings?.youtube_url?.trim() || "",
  };
}
