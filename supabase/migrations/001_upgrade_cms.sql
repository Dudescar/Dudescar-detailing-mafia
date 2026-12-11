-- =============================================================================
-- DCDM Upgrade Migration 001 (Non-destructive, Idempotent)
-- Safe to run on an existing Supabase database without dropping tables or data.
-- =============================================================================

create extension if not exists pgcrypto;

-- Ensure updated_at trigger helper exists
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. Upgrade site_settings with global business, contact, social & about fields
-- -----------------------------------------------------------------------------
alter table public.site_settings
  add column if not exists business_name text not null default '',
  add column if not exists logo_public_id text not null default '',
  add column if not exists favicon_url text not null default '/favicon.png',
  add column if not exists favicon_public_id text not null default '',
  add column if not exists whatsapp_number text not null default '',
  add column if not exists business_address text not null default '',
  add column if not exists google_maps_url text not null default '',
  add column if not exists instagram_url text not null default '',
  add column if not exists facebook_url text not null default '',
  add column if not exists youtube_url text not null default '',
  add column if not exists opening_hours text not null default '',
  add column if not exists footer_description text not null default '',
  add column if not exists copyright_text text not null default '',
  add column if not exists about_image_public_id text not null default '',
  add column if not exists testimonials_index text not null default '06 / Client Voices',
  add column if not exists testimonials_title text not null default 'Trusted by car enthusiasts.',
  add column if not exists testimonials_description text not null default 'Real feedback from vehicle owners who trust our studio.',
  add column if not exists contact_image_public_id text not null default '';

-- Migrate legacy column values cleanly where new columns are still blank
update public.site_settings
set
  business_name = case when business_name = '' then coalesce(studio_name, '') else business_name end,
  business_address = case when business_address = '' then coalesce(studio_location, '') else business_address end,
  opening_hours = case when opening_hours = '' then coalesce(studio_hours, '') else opening_hours end,
  whatsapp_number = case when whatsapp_number = '' then regexp_replace(coalesce(contact_phone, ''), '[^0-9]', '', 'g') else whatsapp_number end,
  footer_description = case when footer_description = '' then coalesce(studio_name, '') else footer_description end,
  copyright_text = case when copyright_text = '' then coalesce(studio_name, 'Dudes Car Detailing Mafia') else copyright_text end
where id = 1;

-- -----------------------------------------------------------------------------
-- 2. Create hero_content table (independent desktop & mobile image/video)
-- -----------------------------------------------------------------------------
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

drop trigger if exists trg_hero_content_updated_at on public.hero_content;
create trigger trg_hero_content_updated_at
before update on public.hero_content
for each row execute function public.set_updated_at();

-- Migrate existing hero values from site_settings if hero_content row 1 does not exist yet
insert into public.hero_content (
  id, heading_line1, heading_line2, description, cta_text, cta_href,
  media_type, media_enabled, desktop_image_url, mobile_image_url, image_alt,
  highlight_index, highlight_title, highlight_description, highlight_image_url, highlight_cta_text, highlight_cta_href
)
select
  1,
  s.hero_title_line1,
  s.hero_title_line2,
  s.hero_subtitle,
  s.hero_cta_text,
  '/services',
  'image',
  true,
  s.hero_image_url,
  s.hero_image_url,
  s.hero_image_alt,
  s.hero_note_index,
  s.hero_note_title,
  s.hero_note_description,
  s.hero_note_image_url,
  s.hero_note_cta_text,
  '/contact'
from public.site_settings s
where s.id = 1
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- 3. Upgrade services & create service_features
-- -----------------------------------------------------------------------------
alter table public.services
  add column if not exists slug text,
  add column if not exists image_public_id text not null default '',
  add column if not exists full_description text not null default '',
  add column if not exists benefits text[] not null default '{}',
  add column if not exists starting_price text not null default '',
  add column if not exists seo_title text not null default '',
  add column if not exists seo_description text not null default '',
  add column if not exists updated_at timestamptz not null default now();

-- Backfill unique slugs for existing rows missing a slug
update public.services
set slug = trim(both '-' from regexp_replace(lower(title), '[^a-z0-9]+', '-', 'g')) || '-' || left(id::text, 4)
where slug is null or slug = '';

-- Deduplicate any clean slugs if possible, keep unique index
create unique index if not exists idx_services_slug_unique on public.services (slug);

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at
before update on public.services
for each row execute function public.set_updated_at();

create table if not exists public.service_features (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_service_features_service_order on public.service_features (service_id, sort_order);

drop trigger if exists trg_service_features_updated_at on public.service_features;
create trigger trg_service_features_updated_at
before update on public.service_features
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Upgrade process_steps & brands
-- -----------------------------------------------------------------------------
alter table public.process_steps
  add column if not exists image_url text not null default '',
  add column if not exists image_public_id text not null default '',
  add column if not exists is_active boolean not null default true,
  add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_process_steps_active_order on public.process_steps (is_active, sort_order);

drop trigger if exists trg_process_steps_updated_at on public.process_steps;
create trigger trg_process_steps_updated_at
before update on public.process_steps
for each row execute function public.set_updated_at();

alter table public.brands
  add column if not exists logo_public_id text not null default '',
  add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_brands_updated_at on public.brands;
create trigger trg_brands_updated_at
before update on public.brands
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Create gallery_categories & upgrade gallery_items
-- -----------------------------------------------------------------------------
create table if not exists public.gallery_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_gallery_categories_active_order on public.gallery_categories (is_active, sort_order);

drop trigger if exists trg_gallery_categories_updated_at on public.gallery_categories;
create trigger trg_gallery_categories_updated_at
before update on public.gallery_categories
for each row execute function public.set_updated_at();

alter table public.gallery_items
  add column if not exists description text not null default '',
  add column if not exists media_type text not null default 'image' check (media_type in ('image', 'video')),
  add column if not exists media_public_id text not null default '',
  add column if not exists service_id uuid references public.services(id) on delete set null,
  add column if not exists category_id uuid references public.gallery_categories(id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_gallery_items_service on public.gallery_items (service_id, is_active, sort_order);
create index if not exists idx_gallery_items_category on public.gallery_items (category_id, is_active, sort_order);

drop trigger if exists trg_gallery_items_updated_at on public.gallery_items;
create trigger trg_gallery_items_updated_at
before update on public.gallery_items
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. Create enquiries table (Car Detailing Booking)
-- -----------------------------------------------------------------------------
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

create index if not exists idx_enquiries_created_at on public.enquiries (created_at desc);
create index if not exists idx_enquiries_status on public.enquiries (status, created_at desc);
create index if not exists idx_enquiries_preferred_date on public.enquiries (preferred_date);

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
before update on public.enquiries
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. Create testimonials table (Customer Feedback)
-- -----------------------------------------------------------------------------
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

create index if not exists idx_testimonials_approved_order on public.testimonials (is_approved, sort_order);

drop trigger if exists trg_testimonials_updated_at on public.testimonials;
create trigger trg_testimonials_updated_at
before update on public.testimonials
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. Row Level Security for new & upgraded tables
-- -----------------------------------------------------------------------------
alter table public.hero_content enable row level security;
alter table public.service_features enable row level security;
alter table public.gallery_categories enable row level security;
alter table public.enquiries enable row level security;
alter table public.testimonials enable row level security;

-- hero_content
drop policy if exists "Public can read hero_content" on public.hero_content;
drop policy if exists "Authenticated can manage hero_content" on public.hero_content;
create policy "Public can read hero_content"
  on public.hero_content for select to anon, authenticated using (true);
create policy "Authenticated can manage hero_content"
  on public.hero_content for all to authenticated using (true) with check (true);

-- service_features
drop policy if exists "Public can read active service_features" on public.service_features;
drop policy if exists "Authenticated can manage service_features" on public.service_features;
create policy "Public can read active service_features"
  on public.service_features for select to anon
  using (exists (select 1 from public.services s where s.id = service_id and s.is_active = true));
create policy "Authenticated can manage service_features"
  on public.service_features for all to authenticated using (true) with check (true);

-- process_steps (tighten anon read to active steps)
drop policy if exists "Public can read process_steps" on public.process_steps;
drop policy if exists "Public can read active process_steps" on public.process_steps;
create policy "Public can read active process_steps"
  on public.process_steps for select to anon using (is_active = true);
drop policy if exists "Authenticated can read process_steps" on public.process_steps;
create policy "Authenticated can read process_steps"
  on public.process_steps for select to authenticated using (true);

-- gallery_categories
drop policy if exists "Public can read active gallery_categories" on public.gallery_categories;
drop policy if exists "Authenticated can manage gallery_categories" on public.gallery_categories;
create policy "Public can read active gallery_categories"
  on public.gallery_categories for select to anon using (is_active = true);
create policy "Authenticated can manage gallery_categories"
  on public.gallery_categories for all to authenticated using (true) with check (true);

-- enquiries (never readable by anon; public submissions insert via server API or anon insert)
drop policy if exists "Anon can submit enquiries" on public.enquiries;
drop policy if exists "Authenticated can manage enquiries" on public.enquiries;
create policy "Anon can submit enquiries"
  on public.enquiries for insert to anon with check (status = 'New');
create policy "Authenticated can manage enquiries"
  on public.enquiries for all to authenticated using (true) with check (true);

-- testimonials
drop policy if exists "Public can read approved testimonials" on public.testimonials;
drop policy if exists "Authenticated can manage testimonials" on public.testimonials;
create policy "Public can read approved testimonials"
  on public.testimonials for select to anon using (is_approved = true);
create policy "Authenticated can manage testimonials"
  on public.testimonials for all to authenticated using (true) with check (true);

-- Explicit Postgres table & schema grants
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
  public.testimonials
to anon;

grant insert on public.enquiries to anon;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
