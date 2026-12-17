import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import type { AdminInitialPayload } from "@/components/admin/AdminDashboard";
import type {
  BrandItem,
  EnquiryItem,
  GalleryCategory,
  GalleryItem,
  HeroContent,
  ProcessStep,
  ServiceFeature,
  ServiceItem,
  SiteSettings,
  StudioStat,
  TestimonialItem,
  WhyChooseUsItem,
} from "@/types/cms";

const EMPTY_SETTINGS: SiteSettings = {
  id: 1,
  business_name: "",
  studio_name: "",
  logo_url: "",
  logo_public_id: "",
  favicon_url: "",
  favicon_public_id: "",
  whatsapp_number: "",
  contact_phone: "",
  contact_email: "",
  business_address: "",
  google_maps_url: "",
  instagram_url: "",
  facebook_url: "",
  youtube_url: "",
  opening_hours: "",
  footer_description: "",
  copyright_text: "",
  studio_location: "",
  studio_hours: "",
  services_index: "",
  services_title: "",
  services_description: "",
  about_index: "",
  about_title: "",
  about_image_url: "",
  about_image_public_id: "",
  about_image_alt: "",
  about_since_label: "",
  about_heading: "",
  about_description: "",
  about_cta_text: "",
  brands_index: "",
  brands_title: "",
  brands_description: "",
  gallery_index: "",
  gallery_title: "",
  why_choose_index: "",
  why_choose_title: "",
  why_choose_image_url: "",
  why_choose_image_public_id: "",
  why_choose_image_alt: "",
  testimonials_index: "",
  testimonials_title: "",
  testimonials_description: "",
  contact_index: "",
  contact_title: "",
  contact_hours: "",
  contact_cta_text: "",
  contact_image_url: "",
  contact_image_public_id: "",
  about_banner_url: "",
  about_banner_public_id: "",
  services_banner_url: "",
  services_banner_public_id: "",
  gallery_banner_url: "",
  gallery_banner_public_id: "",
  contact_banner_url: "",
  contact_banner_public_id: "",
};

const EMPTY_HERO: HeroContent = {
  id: 1,
  heading_line1: "",
  heading_line2: "",
  description: "",
  cta_text: "",
  cta_href: "/services",
  media_type: "image",
  media_enabled: true,
  desktop_image_url: "",
  desktop_image_public_id: "",
  mobile_image_url: "",
  mobile_image_public_id: "",
  desktop_video_url: "",
  desktop_video_public_id: "",
  mobile_video_url: "",
  mobile_video_public_id: "",
  image_alt: "",
  highlight_index: "",
  highlight_title: "",
  highlight_description: "",
  highlight_image_url: "",
  highlight_image_public_id: "",
  highlight_cta_text: "",
  highlight_cta_href: "/contact",
};

export async function loadAdminPayload(): Promise<AdminInitialPayload> {
  const { configured, user, supabase } = await getAdminSession();
  if (!configured || !user || !supabase) {
    redirect("/admin/login");
  }

  const [
    settingsRes,
    heroRes,
    statsRes,
    servicesRes,
    featuresRes,
    processRes,
    brandsRes,
    categoriesRes,
    galleryRes,
    testimonialsRes,
    enquiriesRes,
    keepaliveRes,
    whyChooseRes,
  ] = await Promise.all([
    supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle<SiteSettings>(),
    supabase
      .from("hero_content")
      .select("*")
      .eq("id", 1)
      .maybeSingle<HeroContent>(),
    supabase
      .from("studio_stats")
      .select("id, value, label, is_highlighted, sort_order")
      .order("sort_order", { ascending: true })
      .returns<StudioStat[]>(),
    supabase
      .from("services")
      .select("*")
      .order("sort_order", { ascending: true })
      .returns<ServiceItem[]>(),
    supabase
      .from("service_features")
      .select("*")
      .order("sort_order", { ascending: true })
      .returns<ServiceFeature[]>(),
    supabase
      .from("process_steps")
      .select("*")
      .order("sort_order", { ascending: true })
      .returns<ProcessStep[]>(),
    supabase
      .from("brands")
      .select("*")
      .order("sort_order", { ascending: true })
      .returns<BrandItem[]>(),
    supabase
      .from("gallery_categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .returns<GalleryCategory[]>(),
    supabase
      .from("gallery_items")
      .select("*")
      .order("sort_order", { ascending: true })
      .returns<GalleryItem[]>(),
    supabase
      .from("testimonials")
      .select("*")
      .order("sort_order", { ascending: true })
      .returns<TestimonialItem[]>(),
    supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<EnquiryItem[]>(),
    supabase
      .from("keepalive_pings")
      .select("last_ping_at, ping_count")
      .eq("id", 1)
      .maybeSingle<{ last_ping_at: string; ping_count: number }>(),
    supabase
      .from("why_choose_us_items")
      .select("*")
      .order("sort_order", { ascending: true })
      .returns<WhyChooseUsItem[]>(),
  ]);

  return {
    userEmail: user.email ?? "admin",
    settings: {
      ...EMPTY_SETTINGS,
      ...(settingsRes.data ?? {}),
    },
    hero: heroRes.data ?? EMPTY_HERO,
    stats: statsRes.data ?? [],
    services: servicesRes.data ?? [],
    serviceFeatures: featuresRes.data ?? [],
    processSteps: processRes.data ?? [],
    brands: brandsRes.data ?? [],
    categories: categoriesRes.data ?? [],
    gallery: (galleryRes.data ?? []).map((item) => ({
      ...item,
      show_on_home: Boolean(item.show_on_home),
    })),
    testimonials: testimonialsRes.data ?? [],
    enquiries: enquiriesRes.data ?? [],
    keepalive: keepaliveRes.data ?? null,
    whyChooseUs: whyChooseRes.error ? [] : (whyChooseRes.data ?? []),
  };
}
