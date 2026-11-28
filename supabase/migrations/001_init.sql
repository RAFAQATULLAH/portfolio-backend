create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(), title text not null, slug text not null unique,
  summary text not null, description text not null default '', tech_stack text[] not null default '{}',
  cover_image_url text, gallery text[] not null default '{}', live_url text, github_url text,
  featured boolean not null default false, sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(), name text not null, category text not null,
  level smallint not null check (level between 1 and 5), icon text, sort_order integer not null default 0
);
create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(), company text not null, role text not null,
  location text, start_date date not null, end_date date, description text not null default '',
  sort_order integer not null default 0, check (end_date is null or end_date >= start_date)
);
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(), institution text not null, degree text not null,
  start_date date not null, end_date date, description text not null default '',
  check (end_date is null or end_date >= start_date)
);
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(), name text not null, role text not null,
  company text, quote text not null, avatar_url text, visible boolean not null default false
);
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(), title text not null, slug text not null unique,
  excerpt text not null, content text not null default '', cover_image_url text,
  tags text[] not null default '{}', status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(), name text not null, email text not null,
  subject text not null, message text not null, is_read boolean not null default false,
  created_at timestamptz not null default now()
);
-- id is fixed to 1, allowing at most one profile row.
create table if not exists public.profile (
  id smallint primary key default 1 check (id = 1), full_name text not null,
  headline text not null default '', bio text not null default '', avatar_url text, resume_url text,
  email text, location text, social_links jsonb not null default '{}'::jsonb,
  check (jsonb_typeof(social_links) = 'object')
);

create index if not exists projects_slug_idx on public.projects(slug);
create index if not exists projects_status_idx on public.projects(status);
create index if not exists projects_sort_order_idx on public.projects(sort_order);
create index if not exists blog_posts_slug_idx on public.blog_posts(slug);
create index if not exists blog_posts_status_idx on public.blog_posts(status);
create index if not exists skills_sort_order_idx on public.skills(sort_order);
create index if not exists experience_sort_order_idx on public.experience(sort_order);

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at before update on public.projects for each row execute function public.set_updated_at();
drop trigger if exists blog_posts_set_updated_at on public.blog_posts;
create trigger blog_posts_set_updated_at before update on public.blog_posts for each row execute function public.set_updated_at();

alter table public.admins enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.experience enable row level security;
alter table public.education enable row level security;
alter table public.testimonials enable row level security;
alter table public.blog_posts enable row level security;
alter table public.messages enable row level security;
alter table public.profile enable row level security;

create policy admins_admin_only on public.admins for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy projects_public_read on public.projects for select to anon, authenticated using (status = 'published' or public.is_admin());
create policy projects_admin_write on public.projects for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy skills_public_read on public.skills for select to anon, authenticated using (true);
create policy skills_admin_write on public.skills for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy experience_public_read on public.experience for select to anon, authenticated using (true);
create policy experience_admin_write on public.experience for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy education_public_read on public.education for select to anon, authenticated using (true);
create policy education_admin_write on public.education for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy testimonials_public_read on public.testimonials for select to anon, authenticated using (visible or public.is_admin());
create policy testimonials_admin_write on public.testimonials for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy blog_posts_public_read on public.blog_posts for select to anon, authenticated using (status = 'published' or public.is_admin());
create policy blog_posts_admin_write on public.blog_posts for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy messages_public_insert on public.messages for insert to anon, authenticated with check (true);
create policy messages_admin_read on public.messages for select to authenticated using (public.is_admin());
create policy messages_admin_update on public.messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy messages_admin_delete on public.messages for delete to authenticated using (public.is_admin());
create policy profile_public_read on public.profile for select to anon, authenticated using (true);
create policy profile_admin_write on public.profile for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets(id,name,public) values
 ('project-images','project-images',true), ('resume','resume',true), ('avatars','avatars',true)
on conflict(id) do update set public = excluded.public;
create policy portfolio_storage_public_read on storage.objects for select to anon, authenticated
 using (bucket_id in ('project-images','resume','avatars'));
create policy portfolio_storage_admin_insert on storage.objects for insert to authenticated
 with check (bucket_id in ('project-images','resume','avatars') and public.is_admin());
create policy portfolio_storage_admin_update on storage.objects for update to authenticated
 using (bucket_id in ('project-images','resume','avatars') and public.is_admin())
 with check (bucket_id in ('project-images','resume','avatars') and public.is_admin());
create policy portfolio_storage_admin_delete on storage.objects for delete to authenticated
 using (bucket_id in ('project-images','resume','avatars') and public.is_admin());
