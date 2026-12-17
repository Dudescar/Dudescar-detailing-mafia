export type ProcessIconName = "inspect" | "perfect" | "protect";
export type MediaType = "image" | "video";
export type EnquiryStatus =
  | "New"
  | "Contacted"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export interface SiteSettings {
  id: number;
  business_name: string;
  studio_name: string;
  logo_url: string;
  logo_public_id: string;
  favicon_url: string;
  favicon_public_id: string;
  whatsapp_number: string;
  contact_phone: string;
  contact_email: string;
  business_address: string;
  address_area?: string;
  address_district?: string;
  address_state?: string;
  address_country?: string;
  address_pin?: string;
  google_maps_url: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  opening_hours: string;
  footer_description: string;
  copyright_text: string;
  studio_location: string;
  studio_hours: string;
  services_index: string;
  services_title: string;
  services_description: string;
  about_index: string;
  about_title: string;
  about_image_url: string;
  about_image_public_id: string;
  about_image_alt: string;
  about_since_label: string;
  about_heading: string;
  about_description: string;
  about_cta_text: string;
  brands_index: string;
  brands_title: string;
  brands_description: string;
  gallery_index: string;
  gallery_title: string;
  why_choose_index?: string;
  why_choose_title?: string;
  why_choose_image_url?: string;
  why_choose_image_public_id?: string;
  why_choose_image_alt?: string;
  testimonials_index: string;
  testimonials_title: string;
  testimonials_description: string;
  contact_index: string;
  contact_title: string;
  contact_hours: string;
  contact_cta_text: string;
  contact_image_url: string;
  contact_image_public_id: string;
  about_banner_url?: string;
  about_banner_public_id?: string;
  services_banner_url?: string;
  services_banner_public_id?: string;
  gallery_banner_url?: string;
  gallery_banner_public_id?: string;
  contact_banner_url?: string;
  contact_banner_public_id?: string;
  updated_at?: string;
}

export interface HeroContent {
  id: number;
  heading_line1: string;
  heading_line2: string;
  description: string;
  cta_text: string;
  cta_href: string;
  media_type: MediaType;
  media_enabled: boolean;
  desktop_image_url: string;
  desktop_image_public_id: string;
  mobile_image_url: string;
  mobile_image_public_id: string;
  desktop_video_url: string;
  desktop_video_public_id: string;
  mobile_video_url: string;
  mobile_video_public_id: string;
  image_alt: string;
  highlight_index: string;
  highlight_title: string;
  highlight_description: string;
  highlight_image_url: string;
  highlight_image_public_id: string;
  highlight_cta_text: string;
  highlight_cta_href: string;
  updated_at?: string;
}

export interface StudioStat {
  id: string;
  value: string;
  label: string;
  is_highlighted: boolean;
  sort_order: number;
}

export interface ServiceFeature {
  id: string;
  service_id: string;
  title: string;
  description: string;
  sort_order: number;
}

export interface ServiceMediaItem {
  url: string;
  publicId: string;
}

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  number: string;
  title: string;
  tag?: string;
  description: string;
  full_description: string;
  benefits?: string[];
  starting_price?: string;
  image_url: string;
  image_public_id: string;
  gallery_images?: ServiceMediaItem[];
  faqs?: ServiceFaqItem[];
  seo_title?: string;
  seo_description?: string;
  sort_order: number;
  is_active: boolean;
  updated_at?: string;
  features?: ServiceFeature[];
}

export interface ProcessStep {
  id: string;
  number: string;
  title: string;
  description: string;
  icon_name: ProcessIconName;
  image_url: string;
  image_public_id: string;
  sort_order: number;
  is_active: boolean;
}

export interface BrandItem {
  id: string;
  name: string;
  logo_url: string;
  logo_public_id: string;
  sort_order: number;
  is_active: boolean;
}

export interface GalleryCategory {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
}

export interface GalleryItem {
  id: string;
  caption: string;
  description: string;
  alt_text: string;
  image_url: string;
  media_type: MediaType;
  media_public_id: string;
  service_id: string | null;
  category_id?: string | null;
  sort_order: number;
  is_active: boolean;
  show_on_home: boolean;
}

export interface TestimonialItem {
  id: string;
  customer_name: string;
  vehicle_info: string;
  rating: number;
  feedback: string;
  image_url: string;
  image_public_id: string;
  is_approved: boolean;
  sort_order: number;
  created_at?: string;
}

export interface EnquiryItem {
  id: string;
  reference_number: string;
  full_name: string;
  mobile_number: string;
  whatsapp_number: string;
  email: string;
  vehicle_brand: string;
  vehicle_model: string;
  vehicle_type: string;
  vehicle_registration: string;
  vehicle_color: string;
  selected_service_ids: string[];
  selected_service_names: string[];
  additional_requirements: string;
  preferred_date: string | null;
  preferred_time: string;
  message: string;
  status: EnquiryStatus;
  admin_notes: string;
  created_at: string;
  updated_at?: string;
}

export interface WhyChooseUsItem {
  id: string;
  title: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PublicSiteData {
  configured: boolean;
  dbError?: string | null;
  settings: SiteSettings | null;
  hero: HeroContent | null;
  stats: StudioStat[];
  services: ServiceItem[];
  processSteps: ProcessStep[];
  brands: BrandItem[];
  categories: GalleryCategory[];
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  whyChooseUs: WhyChooseUsItem[];
}
