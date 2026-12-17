-- Add multiple images & FAQ Q&As columns to services for the simplified service details page

alter table public.services
  add column if not exists gallery_images jsonb not null default '[]'::jsonb,
  add column if not exists faqs jsonb not null default '[]'::jsonb;

