-- =============================================================================
-- DCDM Migration 003: Update Logo Asset to /dcdm-logo.png & Verify Seed Assets
-- Safe to re-run (idempotent). Preserves custom Cloudinary URLs already saved.
-- =============================================================================

-- 1. Point default studio logo_url to /dcdm-logo.png if empty or still legacy .webp
update public.site_settings
set logo_url = '/dcdm-logo.png'
where id = 1
  and (
    logo_url is null
    or btrim(logo_url) = ''
    or logo_url = '/dcdm-logo.webp'
  );

-- 2. Ensure favicon_url is present if empty
update public.site_settings
set favicon_url = '/favicon.png'
where id = 1
  and (favicon_url is null or btrim(favicon_url) = '');

-- 3. Ensure About & Contact studio photos are populated if empty
update public.site_settings
set about_image_url = '/detailing-process.png'
where id = 1
  and (about_image_url is null or btrim(about_image_url) = '');

update public.site_settings
set contact_image_url = '/studio-car.png'
where id = 1
  and (contact_image_url is null or btrim(contact_image_url) = '');

-- 4. Ensure Hero banner images are populated if empty
update public.hero_content
set desktop_image_url = '/studio-silver.webp'
where id = 1
  and (desktop_image_url is null or btrim(desktop_image_url) = '');

update public.hero_content
set mobile_image_url = '/studio-silver.webp'
where id = 1
  and (mobile_image_url is null or btrim(mobile_image_url) = '');

update public.hero_content
set highlight_image_url = '/detailing-process.png'
where id = 1
  and (highlight_image_url is null or btrim(highlight_image_url) = '');
