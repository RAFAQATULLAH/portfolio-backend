create or replace function public.admin_public_stats()
returns table (
  total_views bigint,
  unread_messages bigint,
  top_pages jsonb
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    (select count(*) from public.page_views),
    (select count(*) from public.messages where is_read = false),
    coalesce(
      (
        select jsonb_agg(jsonb_build_object('path', ranked.path, 'views', ranked.views))
        from (
          select path, count(*) as views
          from public.page_views
          group by path
          order by views desc, path asc
          limit 10
        ) as ranked
      ),
      '[]'::jsonb
    );
$$;

revoke all on function public.admin_public_stats() from public, anon, authenticated;
grant execute on function public.admin_public_stats() to service_role;
