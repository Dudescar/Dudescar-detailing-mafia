-- =============================================================================
-- Dudes Car Detailing Mafia — Full Supabase Schema, RLS, Storage & Seed Data
-- Safe to run on a fresh project (and re-run safely — idempotent).
-- For upgrading an older existing database, run supabase/migrations/001_upgrade_cms.sql.
-- =============================================================================

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Single-row site settings (Business info, WhatsApp, socials, section headings, about, contact)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  business_name text not null default '',
  studio_name text not null default '',
  logo_url text not null default '/dcdm-logo.webp',
  logo_public_id text not null default '',
  favicon_url text not null default '/favicon.png',
  favicon_public_id text not null default '',
  whatsapp_number text not null default '',
  contact_phone text not null default '',
  contact_email text not null default '',
  business_address text not null default '',
  google_maps_url text not null default '',
  instagram_url text not null default '',
  facebook_url text not null default '',
  youtube_url text not null default '',
  opening_hours text not null default '',
  footer_description text not null default '',
  copyright_text text not null default '',
  studio_location text not null default '',
  studio_hours text not null default '',
  hero_title_line1 text not null default '',
  hero_title_line2 text not null default '',
  hero_subtitle text not null default '',
  hero_cta_text text not null default '',
  hero_image_url text not null default '',
  hero_image_alt text not null default '',
  hero_note_index text not null default '',
  hero_note_title text not null default '',
  hero_note_description text not null default '',
  hero_note_image_url text not null default '',
  hero_note_cta_text text not null default '',
  services_index text not null default 'Services',
  services_title text not null default 'Care in every detail.',
  services_description text not null default '',
  about_index text not null default 'The CAR CARE standard',
  about_title text not null default 'Precision at every stage.',
  about_image_url text not null default '/detailing-process.png',
  about_image_public_id text not null default '',
  about_image_alt text not null default '',
  about_since_label text not null default '',
  about_heading text not null default '',
  about_description text not null default '',
  about_cta_text text not null default 'Inside the studio',
  brands_index text not null default '04 / All makes welcome',
  brands_title text not null default 'We care for all brands.',
  brands_description text not null default '',
  gallery_index text not null default 'Gallery',
  gallery_title text not null default 'Inside the studio.',
  why_choose_index text not null default '',
  why_choose_title text not null default '',
  why_choose_image_url text not null default '',
  why_choose_image_public_id text not null default '',
  why_choose_image_alt text not null default '',
  testimonials_index text not null default '06 / Client Voices',
  testimonials_title text not null default 'Trusted by car enthusiasts.',
  testimonials_description text not null default '',
  contact_index text not null default '07 / Visit the studio',
  contact_title text not null default 'Ready for a better finish?',
  contact_hours text not null default '',
  contact_cta_text text not null default 'Book a consultation',
  contact_image_url text not null default '/studio-car.png',
  contact_image_public_id text not null default '',
  about_banner_url text not null default '',
  about_banner_public_id text not null default '',
  services_banner_url text not null default '',
  services_banner_public_id text not null default '',
  gallery_banner_url text not null default '',
  gallery_banner_public_id text not null default '',
  contact_banner_url text not null default '',
  contact_banner_public_id text not null default '',
  updated_at timestamptz not null default now()
);

-- 2. Hero banner content (independent desktop & mobile image/video)
create table if not exists public.hero_content (
  id integer primary key default 1 check (id = 1),
  heading_line1 text not null default '',
  heading_line2 text not null default '',
  description text not null default '',
  cta_text text not null default '',
  cta_href text not null default '/services',
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  media_enabled boolean not null default true,
  desktop_image_url text not null default '',
  desktop_image_public_id text not null default '',
  mobile_image_url text not null default '',
  mobile_image_public_id text not null default '',
  desktop_video_url text not null default '',
  desktop_video_public_id text not null default '',
  mobile_video_url text not null default '',
  mobile_video_public_id text not null default '',
  image_alt text not null default '',
  highlight_index text not null default '01 / Studio highlight',
  highlight_title text not null default '',
  highlight_description text not null default '',
  highlight_image_url text not null default '',
  highlight_image_public_id text not null default '',
  highlight_cta_text text not null default 'Talk to the studio',
  highlight_cta_href text not null default '/contact',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Studio stats (About highlights & stat tiles)
create table if not exists public.studio_stats (
  id uuid primary key default gen_random_uuid(),
  value text not null,
  label text not null,
  is_highlighted boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Detailing services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  number text not null,
  title text not null,
  tag text not null default '',
  description text not null default '',
  full_description text not null default '',
  benefits text[] not null default '{}',
  starting_price text not null default '',
  image_url text not null default '',
  image_public_id text not null default '',
  gallery_images jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  seo_title text not null default '',
  seo_description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Service features
create table if not exists public.service_features (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Process steps
create table if not exists public.process_steps (
  id uuid primary key default gen_random_uuid(),
  number text not null,
  title text not null,
  description text not null default '',
  icon_name text not null default 'inspect' check (icon_name in ('inspect', 'perfect', 'protect')),
  image_url text not null default '',
  image_public_id text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Brands marquee items
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text not null default '',
  logo_public_id text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Gallery categories
create table if not exists public.gallery_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Gallery items
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  caption text not null,
  description text not null default '',
  alt_text text not null default '',
  image_url text not null,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  media_public_id text not null default '',
  service_id uuid references public.services(id) on delete set null,
  category_id uuid references public.gallery_categories(id) on delete set null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  show_on_home boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Customer detailing enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  full_name text not null,
  mobile_number text not null,
  whatsapp_number text not null default '',
  email text not null default '',
  vehicle_brand text not null,
  vehicle_model text not null,
  vehicle_type text not null,
  vehicle_registration text not null default '',
  vehicle_color text not null default '',
  selected_service_ids uuid[] not null default '{}',
  selected_service_names text[] not null default '{}',
  additional_requirements text not null default '',
  preferred_date date,
  preferred_time text not null default '',
  message text not null default '',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled')),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. Customer testimonials / feedback
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  vehicle_info text not null default '',
  rating integer not null default 5 check (rating >= 1 and rating <= 5),
  feedback text not null,
  image_url text not null default '',
  image_public_id text not null default '',
  is_approved boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. Keepalive heartbeat
create table if not exists public.keepalive_pings (
  id integer primary key default 1 check (id = 1),
  last_ping_at timestamptz not null default now(),
  ping_count bigint not null default 0
);

-- 13. Why Choose Us accordion items (managed manually via Admin)
create table if not exists public.why_choose_us_items (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_studio_stats_order on public.studio_stats (sort_order);
create index if not exists idx_services_active_order on public.services (is_active, sort_order);
create index if not exists idx_service_features_service_order on public.service_features (service_id, sort_order);
create index if not exists idx_process_steps_active_order on public.process_steps (is_active, sort_order);
create index if not exists idx_brands_active_order on public.brands (is_active, sort_order);
create index if not exists idx_gallery_categories_active_order on public.gallery_categories (is_active, sort_order);
create index if not exists idx_gallery_active_order on public.gallery_items (is_active, sort_order);
create index if not exists idx_gallery_items_service on public.gallery_items (service_id, is_active, sort_order);
create index if not exists idx_gallery_items_category on public.gallery_items (category_id, is_active, sort_order);
create index if not exists idx_enquiries_created_at on public.enquiries (created_at desc);
create index if not exists idx_enquiries_status on public.enquiries (status, created_at desc);
create index if not exists idx_testimonials_approved_order on public.testimonials (is_approved, sort_order);
create index if not exists idx_why_choose_us_active_order on public.why_choose_us_items (is_active, sort_order);

-- Triggers
drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at before update on public.site_settings for each row execute function public.set_updated_at();

drop trigger if exists trg_hero_content_updated_at on public.hero_content;
create trigger trg_hero_content_updated_at before update on public.hero_content for each row execute function public.set_updated_at();

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at before update on public.services for each row execute function public.set_updated_at();

drop trigger if exists trg_service_features_updated_at on public.service_features;
create trigger trg_service_features_updated_at before update on public.service_features for each row execute function public.set_updated_at();

drop trigger if exists trg_process_steps_updated_at on public.process_steps;
create trigger trg_process_steps_updated_at before update on public.process_steps for each row execute function public.set_updated_at();

drop trigger if exists trg_brands_updated_at on public.brands;
create trigger trg_brands_updated_at before update on public.brands for each row execute function public.set_updated_at();

drop trigger if exists trg_gallery_categories_updated_at on public.gallery_categories;
create trigger trg_gallery_categories_updated_at before update on public.gallery_categories for each row execute function public.set_updated_at();

drop trigger if exists trg_gallery_items_updated_at on public.gallery_items;
create trigger trg_gallery_items_updated_at before update on public.gallery_items for each row execute function public.set_updated_at();

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at before update on public.enquiries for each row execute function public.set_updated_at();

drop trigger if exists trg_testimonials_updated_at on public.testimonials;
create trigger trg_testimonials_updated_at before update on public.testimonials for each row execute function public.set_updated_at();

drop trigger if exists trg_why_choose_us_items_updated_at on public.why_choose_us_items;
create trigger trg_why_choose_us_items_updated_at before update on public.why_choose_us_items for each row execute function public.set_updated_at();

-- Row Level Security
alter table public.site_settings enable row level security;
alter table public.hero_content enable row level security;
alter table public.studio_stats enable row level security;
alter table public.services enable row level security;
alter table public.service_features enable row level security;
alter table public.process_steps enable row level security;
alter table public.brands enable row level security;
alter table public.gallery_categories enable row level security;
alter table public.gallery_items enable row level security;
alter table public.enquiries enable row level security;
alter table public.testimonials enable row level security;
alter table public.keepalive_pings enable row level security;
alter table public.why_choose_us_items enable row level security;

drop policy if exists "Public can read site_settings" on public.site_settings;
drop policy if exists "Authenticated can manage site_settings" on public.site_settings;
create policy "Public can read site_settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Authenticated can manage site_settings" on public.site_settings for all to authenticated using (true) with check (true);

drop policy if exists "Public can read hero_content" on public.hero_content;
drop policy if exists "Authenticated can manage hero_content" on public.hero_content;
create policy "Public can read hero_content" on public.hero_content for select to anon, authenticated using (true);
create policy "Authenticated can manage hero_content" on public.hero_content for all to authenticated using (true) with check (true);

drop policy if exists "Public can read studio_stats" on public.studio_stats;
drop policy if exists "Authenticated can manage studio_stats" on public.studio_stats;
create policy "Public can read studio_stats" on public.studio_stats for select to anon, authenticated using (true);
create policy "Authenticated can manage studio_stats" on public.studio_stats for all to authenticated using (true) with check (true);

drop policy if exists "Public can read active services" on public.services;
drop policy if exists "Authenticated can manage services" on public.services;
create policy "Public can read active services" on public.services for select to anon using (is_active = true);
create policy "Authenticated can manage services" on public.services for all to authenticated using (true) with check (true);

drop policy if exists "Public can read active service_features" on public.service_features;
drop policy if exists "Authenticated can manage service_features" on public.service_features;
create policy "Public can read active service_features" on public.service_features for select to anon
  using (exists (select 1 from public.services s where s.id = service_id and s.is_active = true));
create policy "Authenticated can manage service_features" on public.service_features for all to authenticated using (true) with check (true);

drop policy if exists "Public can read active process_steps" on public.process_steps;
drop policy if exists "Authenticated can read process_steps" on public.process_steps;
drop policy if exists "Authenticated can manage process_steps" on public.process_steps;
create policy "Public can read active process_steps" on public.process_steps for select to anon using (is_active = true);
create policy "Authenticated can read process_steps" on public.process_steps for select to authenticated using (true);
create policy "Authenticated can manage process_steps" on public.process_steps for all to authenticated using (true) with check (true);

drop policy if exists "Public can read active brands" on public.brands;
drop policy if exists "Authenticated can manage brands" on public.brands;
create policy "Public can read active brands" on public.brands for select to anon using (is_active = true);
create policy "Authenticated can manage brands" on public.brands for all to authenticated using (true) with check (true);

drop policy if exists "Public can read active gallery_categories" on public.gallery_categories;
drop policy if exists "Authenticated can manage gallery_categories" on public.gallery_categories;
create policy "Public can read active gallery_categories" on public.gallery_categories for select to anon using (is_active = true);
create policy "Authenticated can manage gallery_categories" on public.gallery_categories for all to authenticated using (true) with check (true);

drop policy if exists "Public can read active gallery_items" on public.gallery_items;
drop policy if exists "Authenticated can manage gallery_items" on public.gallery_items;
create policy "Public can read active gallery_items" on public.gallery_items for select to anon using (is_active = true);
create policy "Authenticated can manage gallery_items" on public.gallery_items for all to authenticated using (true) with check (true);

drop policy if exists "Anon can submit enquiries" on public.enquiries;
drop policy if exists "Authenticated can manage enquiries" on public.enquiries;
create policy "Anon can submit enquiries" on public.enquiries for insert to anon with check (status = 'New');
create policy "Authenticated can manage enquiries" on public.enquiries for all to authenticated using (true) with check (true);

drop policy if exists "Public can read approved testimonials" on public.testimonials;
drop policy if exists "Authenticated can manage testimonials" on public.testimonials;
create policy "Public can read approved testimonials" on public.testimonials for select to anon using (is_approved = true);
create policy "Authenticated can manage testimonials" on public.testimonials for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated can read keepalive_pings" on public.keepalive_pings;
create policy "Authenticated can read keepalive_pings" on public.keepalive_pings for select to authenticated using (true);

drop policy if exists "Public can read active why_choose_us_items" on public.why_choose_us_items;
drop policy if exists "Authenticated can manage why_choose_us_items" on public.why_choose_us_items;
create policy "Public can read active why_choose_us_items" on public.why_choose_us_items for select to anon using (is_active = true);
create policy "Authenticated can manage why_choose_us_items" on public.why_choose_us_items for all to authenticated using (true) with check (true);

-- Explicit Postgres table & schema grants (required for Supabase publishable/secret keys)
grant usage on schema public to anon, authenticated, service_role;

grant select on
  public.site_settings,
  public.hero_content,
  public.studio_stats,
  public.services,
  public.service_features,
  public.process_steps,
  public.brands,
  public.gallery_categories,
  public.gallery_items,
  public.testimonials,
  public.why_choose_us_items
to anon;

grant insert on public.enquiries to anon;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- Optional fallback storage bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('studio-assets', 'studio-assets', true, 5242880, array['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml'])
on conflict (id) do nothing;

drop policy if exists "Public can view studio assets" on storage.objects;
drop policy if exists "Authenticated can upload studio assets" on storage.objects;
drop policy if exists "Authenticated can update studio assets" on storage.objects;
drop policy if exists "Authenticated can delete studio assets" on storage.objects;

create policy "Public can view studio assets" on storage.objects for select to anon, authenticated using (bucket_id = 'studio-assets');
create policy "Authenticated can upload studio assets" on storage.objects for insert to authenticated with check (bucket_id = 'studio-assets');
create policy "Authenticated can update studio assets" on storage.objects for update to authenticated using (bucket_id = 'studio-assets') with check (bucket_id = 'studio-assets');
create policy "Authenticated can delete studio assets" on storage.objects for delete to authenticated using (bucket_id = 'studio-assets');

-- =============================================================================
-- Initial Seed Data (Exact Original Figma Design Content & Images)
-- =============================================================================
insert into public.site_settings (
  id, business_name, studio_name, logo_url, favicon_url, whatsapp_number, contact_phone, contact_email,
  business_address, google_maps_url, opening_hours, footer_description, copyright_text,
  studio_location, studio_hours,
  services_index, services_title, services_description,
  about_index, about_title, about_image_url, about_image_alt, about_since_label, about_heading, about_description, about_cta_text,
  brands_index, brands_title, brands_description,
  gallery_index, gallery_title,
  testimonials_index, testimonials_title, testimonials_description,
  contact_index, contact_title, contact_hours, contact_cta_text, contact_image_url
) values (
  1,
  'Dudes Car Detailing Mafia',
  'Dudes Car Detailing Mafia',
  '/dcdm-logo.png',
  '/favicon.png',
  '919999999999',
  '+91 99999 99999',
  'hello@carcare.in',
  'Rajakkad (NR City), Idukki, Kerala',
  'https://maps.google.com/?q=Rajakkad+Idukki+Kerala',
  'Mon–Sat, 9:00 AM–7:00 PM',
  'Expert care for exceptional cars, from the first inspection to the final finish.',
  'Dudes Car Detailing Mafia',
  'Rajakkad (NR City), Idukki, Kerala',
  'Mon–Sat, 9:00 AM–7:00 PM',
  'Services',
  'Care in every detail.',
  'From paint protection to a bespoke finish, explore the treatments available at our Rajakkad, Idukki studio.',
  'The CAR CARE standard',
  'Precision at every stage.',
  '/detailing-process.png',
  'A technician working on a vehicle''s finish',
  'Idukki, Kerala',
  'Good finishes come from careful work.',
  'Dudes Car Detailing Mafia is a professional car and bike detailing studio located in Rajakkad (NR City), Idukki, Kerala.',
  'Inside the studio',
  '04 / All makes welcome',
  'We care for all brands.',
  'From daily drivers to rare performance cars, every vehicle gets the same attention.',
  'Gallery',
  'Inside the studio.',
  '06 / Client Voices',
  'Trusted by car enthusiasts.',
  'Verified reflections from owners across Kerala who trust our studio with their vehicles.',
  '06 / Visit the studio',
  'Ready for a better finish?',
  'Rajakkad (NR City), Idukki, Kerala · Mon–Sat, 9:00 AM–7:00 PM',
  'Call the studio',
  '/studio-car.png'
) on conflict (id) do nothing;

insert into public.hero_content (
  id, heading_line1, heading_line2, description, cta_text, cta_href,
  media_type, media_enabled, desktop_image_url, mobile_image_url, image_alt,
  highlight_index, highlight_title, highlight_description, highlight_image_url, highlight_cta_text, highlight_cta_href
) values (
  1,
  'Permanent glow.',
  'Lasting protection.',
  'Expert care for exceptional cars, from the first inspection to the final finish.',
  'Explore services',
  '/services',
  'image',
  true,
  '/studio-silver.webp',
  '/studio-silver.webp',
  'Silver sports coupe in a dim studio with red lighting',
  '01 / Studio highlight',
  'Protection, tailored to your car.',
  'We''ll help you choose the right film, coating or finish for the way you drive.',
  '/detailing-process.png',
  'Talk to the studio',
  '/contact'
) on conflict (id) do nothing;

insert into public.keepalive_pings (id, last_ping_at, ping_count) values (1, now(), 0) on conflict (id) do nothing;

insert into public.studio_stats (value, label, is_highlighted, sort_order)
select v.value, v.label, v.is_highlighted, v.sort_order
from (values
  ('24+', 'Years of legacy', false, 1),
  ('100+', 'World-class brands', false, 2),
  ('20K+', 'Happy customers', false, 3),
  ('100%', 'Certified professionals', true, 4)
) as v(value, label, is_highlighted, sort_order)
where not exists (select 1 from public.studio_stats);

insert into public.services (slug, number, title, tag, description, full_description, benefits, image_url, sort_order, is_active)
select v.slug, v.number, v.title, v.tag, v.description, v.full_description, v.benefits, v.image_url, v.sort_order, true
from (values
  ('paint-protection-film', '01', 'Paint Protection Film', 'Invisible armour', 'Self-healing, optically clear protection against stone chips, scratches and road debris.', 'Precision-cut TPU paint protection film engineered to absorb road impact and self-heal light swirls under heat.', array['Self-healing top coat', 'UV & yellowing resistance', '10-year manufacturer warranty'], '/studio-car.png', 1),
  ('ceramic-coating', '02', 'Ceramic Coating', 'Deep gloss', 'Long-lasting hydrophobic protection with a mirror-like, showroom finish.', 'Multi-layer SiO2 ceramic armour that bonds at the molecular level to protect clear coat against acid rain, bird droppings, and UV oxidation.', array['Extreme hydrophobic beading', 'Deep mirror gloss', 'Easier maintenance washes'], '/detailing-process.png', 2),
  ('nano-diamond-ceramic', '03', 'Nano Diamond Ceramic', 'Maximum hardness', 'Advanced nano-diamond technology for exceptional clarity and resilience.', 'High-solid nano-diamond matrix delivering unmatched surface slickness and chemical resistance.', array['High scratch resistance', 'Ultra-slick surface', 'Long-term gloss retention'], '/hero-car.png', 3),
  ('graphene-coating', '04', 'Graphene Coating', 'Next-gen protection', 'Reduced heat retention, superior water spotting resistance and rich depth.', 'Carbon-graphene reinforced ceramic coating designed for tropical heat and monsoon conditions.', array['Lower water spotting', 'High thermal dissipation', 'Deep wet look'], '/studio-car.png', 4),
  ('borophene-coating', '05', 'Borophene Coating', 'Ultra performance', 'A cutting-edge molecular barrier engineered for extreme durability.', 'Next-generation borophene protection offering industry-leading hardness and clarity.', array['Extreme chemical resistance', 'Glass-like optical depth', 'Extended durability'], '/detailing-process.png', 5),
  ('sunfilm-tinting', '06', 'Sunfilm Tinting', 'Cooler cabin', 'Premium heat and UV rejection without compromising visibility.', 'IR-blocking automotive films keeping your cabin cool while protecting interior leather and trim.', array['99% UV rejection', 'High infrared heat rejection', 'Zero signal interference'], '/hero-car.png', 6),
  ('premium-accessories', '07', 'Premium Accessories', 'Curated upgrades', 'Elevated comfort, style and utility from trusted global manufacturers.', 'Handpicked interior, lighting, and protection upgrades installed cleanly by studio technicians.', array['OEM-grade fitment', 'Trusted global brands', 'Clean wiring & installation'], '/studio-car.png', 7),
  ('custom-paint-jobs', '08', 'Custom Paint Jobs', 'Made distinctive', 'Bespoke colours and flawless finishes delivered by master paint technicians.', 'Booth-cured custom paintwork, caliper finishes, and trim restoration with showroom color matching.', array['Dust-controlled paint booth', 'OEM & custom color matching', 'Multi-stage wet sanding & polish'], '/detailing-process.png', 8),
  ('underbody-protection', '09', 'Underbody Protection', 'All-road defence', 'Heavy-duty corrosion and impact protection made for Kerala''s conditions.', 'Rubberized anti-rust and sound-deadening underbody coatings built for heavy monsoons and coastal humidity.', array['Rust & corrosion shield', 'Stone chip dampening', 'Reduced road noise'], '/hero-car.png', 9)
) as v(slug, number, title, tag, description, full_description, benefits, image_url, sort_order)
where not exists (select 1 from public.services);

insert into public.service_features (service_id, title, description, sort_order)
select s.id, f.title, f.description, f.sort_order
from public.services s
join (values
  ('paint-protection-film', 'Computer-Cut Precision', 'Plotter-cut templates ensure seamless edges with zero blade contact on factory paint.', 1),
  ('paint-protection-film', 'Heat-Activated Self-Healing', 'Light wash swirls disappear cleanly with sun or warm water exposure.', 2),
  ('ceramic-coating', '9H Molecular Bond', 'Forms a semi-permanent glass shield over corrected clear coat.', 1),
  ('ceramic-coating', 'Hydrophobic Water Beading', 'Repels mud, rain, and road film for effortless maintenance.', 2),
  ('nano-diamond-ceramic', 'Multi-Layer Clarity', 'Nano-diamond matrix deepens metallic flakes and dark paint depth.', 1),
  ('graphene-coating', 'Thermal & Spot Resistance', 'Reduces surface heat buildup and minimizes hard-water mineral etching.', 1),
  ('borophene-coating', 'Extreme Chemical Shield', 'Built for maximum abrasion and acid resistance across harsh conditions.', 1),
  ('sunfilm-tinting', 'Infrared Heat Rejection', 'Lowers cabin temperature noticeably during peak Kerala summers.', 1),
  ('premium-accessories', 'OEM Fit & Finish', 'Factory-grade routing and warranty-safe installation.', 1),
  ('custom-paint-jobs', 'Booth-Cured Finish', 'Multi-stage wet sanding and rotary/DA polishing for mirror reflection.', 1),
  ('underbody-protection', 'Monsoon & Coastal Defence', 'Protects chassis rails, wheel wells, and suspension mounts from rust.', 1)
) as f(slug, title, description, sort_order)
on f.slug = s.slug
where not exists (select 1 from public.service_features);

insert into public.process_steps (number, title, description, icon_name, sort_order, is_active)
select v.number, v.title, v.description, v.icon_name, v.sort_order, true
from (values
  ('01', 'Inspect.', 'We map every surface and define the right treatment.', 'inspect', 1),
  ('02', 'Perfect.', 'Our technicians restore clarity, depth and detail.', 'perfect', 2),
  ('03', 'Protect.', 'Advanced coatings lock in a lasting finish.', 'protect', 3)
) as v(number, title, description, icon_name, sort_order)
where not exists (select 1 from public.process_steps);

insert into public.brands (name, logo_url, sort_order, is_active)
select v.name, v.logo_url, v.sort_order, true
from (values
  ('Mercedes-Benz', '/brand-logos/mercedes.svg', 1),
  ('BMW', '/brand-logos/bmw.svg', 2),
  ('Audi', '/brand-logos/audi.svg', 3),
  ('Porsche', '/brand-logos/porsche.svg', 4),
  ('Land Rover', '/brand-logos/landrover.svg', 5),
  ('Volvo', '/brand-logos/volvo.svg', 6),
  ('Lexus', '/brand-logos/lexus.svg', 7),
  ('Jaguar', '/brand-logos/jaguar.svg', 8)
) as v(name, logo_url, sort_order)
where not exists (select 1 from public.brands);

insert into public.gallery_categories (name, slug, sort_order, is_active)
select v.name, v.slug, v.sort_order, true
from (values
  ('Studio Finish', 'studio-finish', 1),
  ('Paint Correction', 'paint-correction', 2),
  ('Ceramic & PPF', 'ceramic-ppf', 3)
) as v(name, slug, sort_order)
where not exists (select 1 from public.gallery_categories);

insert into public.gallery_items (caption, description, alt_text, image_url, media_type, service_id, category_id, sort_order, is_active, show_on_home)
select
  v.caption,
  v.description,
  v.alt_text,
  v.image_url,
  'image',
  (select id from public.services where slug = v.service_slug limit 1),
  (select id from public.gallery_categories where slug = v.cat_slug limit 1),
  v.sort_order,
  true,
  true
from (values
  ('Studio finish', 'Deep gloss inspection under studio bay lighting.', 'Rear view of a black sports car under studio lights', '/studio-car.png', 'paint-protection-film', 'studio-finish', 1),
  ('Surface and reflection', 'Multi-stage paint correction and ceramic depth.', 'Front quarter of a dark coupe with red highlights', '/hero-car.png', 'ceramic-coating', 'ceramic-ppf', 2)
) as v(caption, description, alt_text, image_url, service_slug, cat_slug, sort_order)
where not exists (select 1 from public.gallery_items);

insert into public.testimonials (customer_name, vehicle_info, rating, feedback, is_approved, sort_order)
select v.customer_name, v.vehicle_info, v.rating, v.feedback, true, v.sort_order
from (values
  ('Arjun Nair', 'BMW M340i · Ceramic Coating', 5, 'Unmatched attention to detail. The mirror gloss and hydrophobic beading after six months in Kerala monsoon are still unreal.', 1),
  ('Rohan Menon', 'Porsche 911 · Full Body PPF', 5, 'Cleanest edge wrapping I have ever seen. You genuinely cannot tell there is film on the panels.', 2),
  ('Siddharth Varma', 'Land Rover Defender · Underbody & Graphene', 5, 'Honest consultation, transparent timeline, and showroom-level delivery. Worth every kilometer from Trivandrum.', 3)
) as v(customer_name, vehicle_info, rating, feedback, sort_order)
where not exists (select 1 from public.testimonials);
