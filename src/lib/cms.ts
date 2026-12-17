import { unstable_cache } from "next/cache";
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/public";
import type {
  BrandItem,
  GalleryCategory,
  GalleryItem,
  HeroContent,
  ProcessStep,
  PublicSiteData,
  ServiceFeature,
  ServiceItem,
  SiteSettings,
  StudioStat,
  TestimonialItem,
  WhyChooseUsItem,
} from "@/types/cms";

export const SITE_CONTENT_TAG = "site-content";

const EMPTY_PUBLIC_DATA: PublicSiteData = {
  configured: false,
  dbError: null,
  settings: null,
  hero: null,
  stats: [],
  services: [],
  processSteps: [],
  brands: [],
  categories: [],
  gallery: [],
  testimonials: [],
  whyChooseUs: [],
};

const BASE_SETTINGS_COLUMNS = [
  "id",
  "business_name",
  "studio_name",
  "logo_url",
  "logo_public_id",
  "favicon_url",
  "favicon_public_id",
  "whatsapp_number",
  "contact_phone",
  "contact_email",
  "business_address",
  "google_maps_url",
  "instagram_url",
  "facebook_url",
  "youtube_url",
  "opening_hours",
  "footer_description",
  "copyright_text",
  "studio_location",
  "studio_hours",
  "services_index",
  "services_title",
  "services_description",
  "about_index",
  "about_title",
  "about_image_url",
  "about_image_public_id",
  "about_image_alt",
  "about_since_label",
  "about_heading",
  "about_description",
  "about_cta_text",
  "brands_index",
  "brands_title",
  "brands_description",
  "gallery_index",
  "gallery_title",
  "testimonials_index",
  "testimonials_title",
  "testimonials_description",
  "contact_index",
  "contact_title",
  "contact_hours",
  "contact_cta_text",
  "contact_image_url",
  "contact_image_public_id",
  "updated_at",
].join(", ");

const SETTINGS_COLUMNS = [
  BASE_SETTINGS_COLUMNS,
  "why_choose_index",
  "why_choose_title",
  "why_choose_image_url",
  "why_choose_image_public_id",
  "why_choose_image_alt",
  "about_banner_url",
  "about_banner_public_id",
  "services_banner_url",
  "services_banner_public_id",
  "gallery_banner_url",
  "gallery_banner_public_id",
  "contact_banner_url",
  "contact_banner_public_id",
].join(", ");

const HERO_COLUMNS = [
  "id",
  "heading_line1",
  "heading_line2",
  "description",
  "cta_text",
  "cta_href",
  "media_type",
  "media_enabled",
  "desktop_image_url",
  "desktop_image_public_id",
  "mobile_image_url",
  "mobile_image_public_id",
  "desktop_video_url",
  "desktop_video_public_id",
  "mobile_video_url",
  "mobile_video_public_id",
  "image_alt",
  "highlight_index",
  "highlight_title",
  "highlight_description",
  "highlight_image_url",
  "highlight_image_public_id",
  "highlight_cta_text",
  "highlight_cta_href",
  "updated_at",
].join(", ");

async function fetchPublicSiteData(): Promise<PublicSiteData> {
  if (!isSupabaseConfigured()) {
    return EMPTY_PUBLIC_DATA;
  }

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return EMPTY_PUBLIC_DATA;
  }

  try {
    const [
      settingsRes,
      heroRes,
      statsRes,
      servicesRes,
      processRes,
      brandsRes,
      categoriesRes,
      galleryRes,
      testimonialsRes,
      whyChooseRes,
    ] = await Promise.all([
      supabase
        .from("site_settings")
        .select(SETTINGS_COLUMNS)
        .eq("id", 1)
        .maybeSingle<SiteSettings>(),
      supabase
        .from("hero_content")
        .select(HERO_COLUMNS)
        .eq("id", 1)
        .maybeSingle<HeroContent>(),
      supabase
        .from("studio_stats")
        .select("id, value, label, is_highlighted, sort_order")
        .order("sort_order", { ascending: true })
        .returns<StudioStat[]>(),
      supabase
        .from("services")
        .select(
          "id, slug, number, title, tag, description, full_description, benefits, starting_price, image_url, image_public_id, seo_title, seo_description, sort_order, is_active"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .returns<ServiceItem[]>(),
      supabase
        .from("process_steps")
        .select(
          "id, number, title, description, icon_name, image_url, image_public_id, sort_order, is_active"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .returns<ProcessStep[]>(),
      supabase
        .from("brands")
        .select("id, name, logo_url, logo_public_id, sort_order, is_active")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .returns<BrandItem[]>(),
      supabase
        .from("gallery_categories")
        .select("id, name, slug, sort_order, is_active")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .returns<GalleryCategory[]>(),
      supabase
        .from("gallery_items")
        .select(
          "id, caption, description, alt_text, image_url, media_type, media_public_id, service_id, category_id, sort_order, is_active, show_on_home"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .returns<GalleryItem[]>(),
      supabase
        .from("testimonials")
        .select(
          "id, customer_name, vehicle_info, rating, feedback, image_url, image_public_id, is_approved, sort_order, created_at"
        )
        .eq("is_approved", true)
        .order("sort_order", { ascending: true })
        .returns<TestimonialItem[]>(),
      supabase
        .from("why_choose_us_items")
        .select("id, title, description, sort_order, is_active")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .returns<WhyChooseUsItem[]>(),
    ]);

    let settingsData = settingsRes.data ?? null;
    let settingsError = settingsRes.error;
    if (
      settingsError &&
      /(why_choose_|_banner_)/i.test(settingsError.message)
    ) {
      const fallbackSettings = await supabase
        .from("site_settings")
        .select(BASE_SETTINGS_COLUMNS)
        .eq("id", 1)
        .maybeSingle<SiteSettings>();
      settingsData = fallbackSettings.data ?? null;
      settingsError = fallbackSettings.error;
    }

    let galleryItems = galleryRes.data ?? [];
    if (galleryRes.error) {
      // Fallback if 002_gallery_home_featured.sql migration hasn't been run yet
      const fallbackGal = await supabase
        .from("gallery_items")
        .select(
          "id, caption, description, alt_text, image_url, media_type, media_public_id, service_id, category_id, sort_order, is_active"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      galleryItems = (fallbackGal.data ?? []).map((item) => ({
        ...item,
        show_on_home: false,
      })) as GalleryItem[];
    }

    const firstError =
      settingsError?.message ||
      heroRes.error?.message ||
      servicesRes.error?.message ||
      null;

    return {
      configured: true,
      dbError: firstError,
      settings: settingsData,
      hero: heroRes.data ?? null,
      stats: statsRes.data ?? [],
      services: servicesRes.data ?? [],
      processSteps: processRes.data ?? [],
      brands: brandsRes.data ?? [],
      categories: categoriesRes.data ?? [],
      gallery: galleryItems,
      testimonials: testimonialsRes.data ?? [],
      whyChooseUs: whyChooseRes.error ? [] : (whyChooseRes.data ?? []),
    };
  } catch {
    return { ...EMPTY_PUBLIC_DATA, configured: true };
  }
}

const getCachedPublicSiteData = unstable_cache(
  fetchPublicSiteData,
  ["public-site-data"],
  {
    revalidate: 3600,
    tags: [SITE_CONTENT_TAG],
  }
);

export async function getPublicSiteData(): Promise<PublicSiteData> {
  if (process.env.NODE_ENV === "development") {
    return fetchPublicSiteData();
  }
  return getCachedPublicSiteData();
}

async function fetchServiceFeaturesByServiceId(
  serviceId: string
): Promise<ServiceFeature[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("service_features")
    .select("id, service_id, title, description, sort_order")
    .eq("service_id", serviceId)
    .order("sort_order", { ascending: true })
    .returns<ServiceFeature[]>();

  return data ?? [];
}

export async function getServiceDetailBySlug(slug: string): Promise<{
  site: PublicSiteData;
  service: ServiceItem | null;
  features: ServiceFeature[];
  gallery: GalleryItem[];
}> {
  const site = await getPublicSiteData();
  const service = site.services.find((item) => item.slug === slug) ?? null;

  if (!service) {
    return { site, service: null, features: [], gallery: [] };
  }

  const getCachedFeatures = unstable_cache(
    () => fetchServiceFeaturesByServiceId(service.id),
    [`service-features-${service.id}`],
    { revalidate: 3600, tags: [SITE_CONTENT_TAG] }
  );

  const features = await getCachedFeatures();
  const gallery = site.gallery.filter((item) => item.service_id === service.id);

  return { site, service, features, gallery };
}
