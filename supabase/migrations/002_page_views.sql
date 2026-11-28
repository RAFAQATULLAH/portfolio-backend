create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  referrer text,
  created_at timestamptz not null default now()
);

create index if not exists page_views_created_at_idx on public.page_views (created_at desc);
create index if not exists page_views_path_idx on public.page_views (path);

alter table public.page_views enable row level security;
create policy page_views_public_insert on public.page_views
  for insert to anon, authenticated with check (true);
create policy page_views_admin_read on public.page_views
  for select to authenticated using (public.is_admin());
create policy page_views_admin_update on public.page_views
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy page_views_admin_delete on public.page_views
  for delete to authenticated using (public.is_admin());
