-- =============================================================================
-- DCDM Migration 004: Why Choose Us Section (Header, Image & Accordion Items)
-- Safe to re-run (idempotent). No hardcoded content inserted.
-- =============================================================================

alter table public.site_settings
  add column if not exists why_choose_index text not null default '',
  add column if not exists why_choose_title text not null default '',
  add column if not exists why_choose_image_url text not null default '',
  add column if not exists why_choose_image_public_id text not null default '',
  add column if not exists why_choose_image_alt text not null default '';

create table if not exists public.why_choose_us_items (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_why_choose_us_active_order
  on public.why_choose_us_items (is_active, sort_order);

drop trigger if exists trg_why_choose_us_items_updated_at on public.why_choose_us_items;
create trigger trg_why_choose_us_items_updated_at
  before update on public.why_choose_us_items
  for each row execute function public.set_updated_at();

alter table public.why_choose_us_items enable row level security;

drop policy if exists "Public can read active why_choose_us_items" on public.why_choose_us_items;
drop policy if exists "Authenticated can manage why_choose_us_items" on public.why_choose_us_items;

create policy "Public can read active why_choose_us_items"
  on public.why_choose_us_items for select to anon using (is_active = true);

create policy "Authenticated can manage why_choose_us_items"
  on public.why_choose_us_items for all to authenticated using (true) with check (true);

grant select on public.why_choose_us_items to anon;
grant select, insert, update, delete on public.why_choose_us_items to authenticated;
grant all privileges on public.why_choose_us_items to service_role;

