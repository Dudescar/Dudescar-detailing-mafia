-- Remove initial dummy/seed data from Supabase tables
-- Safe to run in Supabase SQL Editor: targets only the seeded dummy records
-- without deleting content you manually uploaded in Admin.

-- 1. Remove dummy testimonials
delete from public.testimonials
where customer_name in ('Arjun Nair', 'Rohan Menon', 'Siddharth Varma');

-- 2. Remove dummy gallery items
delete from public.gallery_items
where image_url in ('/studio-car.png', '/hero-car.png', '/detailing-process.png')
  and caption in ('Studio finish', 'Surface and reflection');

-- 3. Remove dummy services (only those still using default local placeholder images)
delete from public.services
where slug in (
  'paint-protection-film',
  'ceramic-coating',
  'nano-diamond-ceramic',
  'graphene-coating',
  'borophene-coating',
  'sunfilm-tinting',
  'premium-accessories',
  'custom-paint-jobs',
  'underbody-protection'
)
and image_url in ('/studio-car.png', '/detailing-process.png', '/hero-car.png', '');

-- 4. Remove dummy brands
delete from public.brands
where logo_url like '/brand-logos/%';

-- 5. Remove dummy process steps
delete from public.process_steps
where title in ('Inspect.', 'Perfect.', 'Protect.');

-- 6. Remove dummy studio stats
delete from public.studio_stats
where label in (
  'Years of legacy',
  'World-class brands',
  'Happy customers',
  'Certified professionals'
);

-- 7. Clear dummy placeholder phone/email/banner paths on site_settings if still unchanged
update public.site_settings
set
  whatsapp_number = case when whatsapp_number = '919999999999' then '' else whatsapp_number end,
  contact_phone   = case when contact_phone = '+91 99999 99999' then '' else contact_phone end,
  contact_email   = case when contact_email = 'hello@carcare.in' then '' else contact_email end,
  about_image_url = case when about_image_url = '/detailing-process.png' then '' else about_image_url end,
  contact_image_url = case when contact_image_url = '/studio-car.png' then '' else contact_image_url end
where id = 1;

