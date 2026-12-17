-- =============================================================================
-- DCDM Migration 005: Page Top Banner Images (About, Services, Gallery, Contact)
-- Safe to re-run (idempotent). No hardcoded images inserted.
-- =============================================================================

alter table public.site_settings
  add column if not exists about_banner_url text not null default '',
  add column if not exists about_banner_public_id text not null default '',
  add column if not exists services_banner_url text not null default '',
  add column if not exists services_banner_public_id text not null default '',
  add column if not exists gallery_banner_url text not null default '',
  add column if not exists gallery_banner_public_id text not null default '',
  add column if not exists contact_banner_url text not null default '',
  add column if not exists contact_banner_public_id text not null default '';

