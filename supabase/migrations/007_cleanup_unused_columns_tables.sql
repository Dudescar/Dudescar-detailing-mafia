-- Remove unused tables and columns that are no longer used by the website or admin panel.
-- Safe to re-run (uses IF EXISTS / CASCADE).

-- 1. Drop unused tables (service_features & gallery_categories)
drop table if exists public.service_features cascade;
drop table if exists public.gallery_categories cascade;

-- 2. Drop unused category_id index & column from gallery_items
drop index if exists public.idx_gallery_items_category;
alter table public.gallery_items
  drop column if exists category_id;

-- 3. Drop removed service columns from services
alter table public.services
  drop column if exists tag,
  drop column if exists benefits,
  drop column if exists starting_price,
  drop column if exists seo_title,
  drop column if exists seo_description;

-- 4. Drop legacy hero_* columns from site_settings (superseded by hero_content table)
alter table public.site_settings
  drop column if exists hero_title_line1,
  drop column if exists hero_title_line2,
  drop column if exists hero_subtitle,
  drop column if exists hero_cta_text,
  drop column if exists hero_image_url,
  drop column if exists hero_image_alt,
  drop column if exists hero_note_index,
  drop column if exists hero_note_title,
  drop column if exists hero_note_description,
  drop column if exists hero_note_image_url,
  drop column if exists hero_note_cta_text;

