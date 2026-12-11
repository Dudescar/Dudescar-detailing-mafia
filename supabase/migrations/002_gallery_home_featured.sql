-- =============================================================================
-- DCDM Migration 002: Homepage Featured Gallery Flag (max 3 on Home)
-- Safe to re-run (idempotent).
-- =============================================================================

alter table public.gallery_items
  add column if not exists show_on_home boolean not null default false;

create index if not exists idx_gallery_home_order
  on public.gallery_items (is_active, show_on_home, sort_order);

-- Mark up to 3 existing active items for homepage display if none are marked yet
with first_three as (
  select id
  from public.gallery_items
  where is_active = true
  order by sort_order asc, created_at asc
  limit 3
)
update public.gallery_items g
set show_on_home = true
from first_three f
where g.id = f.id
  and not exists (select 1 from public.gallery_items where show_on_home = true);
