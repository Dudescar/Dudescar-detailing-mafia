-- =============================================================================
-- Safe Migration 002: Centralized Business Location Fields & Kollam Cleanup
-- Preserves all existing tables, records, RLS policies, and media.
-- =============================================================================

alter table public.site_settings
  add column if not exists address_area text not null default 'Rajakkad (NR City)',
  add column if not exists address_district text not null default 'Idukki',
  add column if not exists address_state text not null default 'Kerala',
  add column if not exists address_country text not null default 'India',
  add column if not exists address_pin text not null default '';

update public.site_settings
set
  business_address = case
    when coalesce(trim(business_address), '') = ''
      or business_address ilike '%kollam%'
      or business_address ilike '%rajakad%'
    then 'Rajakkad (NR City), Idukki, Kerala'
    else trim(business_address)
  end,
  studio_location = case
    when coalesce(trim(studio_location), '') = ''
      or studio_location ilike '%kollam%'
      or studio_location ilike '%rajakad%'
    then 'Rajakkad (NR City), Idukki, Kerala'
    else trim(studio_location)
  end,
  services_description = case
    when services_description ilike '%kollam%'
    then 'From paint protection film to ceramic and graphene coatings, explore treatments at our Rajakkad, Idukki studio.'
    else services_description
  end,
  about_since_label = case
    when about_since_label ilike '%kollam%'
    then replace(about_since_label, 'Kollam', 'Idukki')
    else about_since_label
  end,
  about_description = case
    when about_description ilike '%kollam%'
    then 'Dudes Car Detailing Mafia is a professional car and bike detailing studio located in Rajakkad (NR City), Idukki, Kerala.'
    else about_description
  end,
  contact_hours = case
    when contact_hours ilike '%kollam%' or contact_hours ilike '%rajakad%'
    then concat('Rajakkad (NR City), Idukki, Kerala · ', coalesce(nullif(trim(opening_hours), ''), 'Mon–Sat, 9:00 AM–7:00 PM'))
    else contact_hours
  end,
  google_maps_url = trim(google_maps_url)
where id = 1;
