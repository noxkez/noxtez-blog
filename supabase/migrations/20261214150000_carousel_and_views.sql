alter table public.settings add column if not exists carousel_enabled boolean not null default true;
create or replace function public.add_view(p_id uuid)
returns void language sql security definer set search_path='' as $$
  update public.posts set views=coalesce(views,0)+1
  where id=p_id and (status='published' or (status='scheduled' and published_at<=now()));
$$;
notify pgrst, 'reload schema';
