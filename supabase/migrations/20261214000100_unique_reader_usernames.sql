begin;
create schema if not exists noxtez_private;
create table if not exists noxtez_private.reader_usernames (
  owner_hash bytea primary key,
  username text not null,
  name_key text not null unique,
  changed_at timestamptz not null default now()
);
alter table noxtez_private.reader_usernames enable row level security;
revoke all on schema noxtez_private from public, anon, authenticated;
revoke all on noxtez_private.reader_usernames from public, anon, authenticated;
create or replace function public.claim_reader_username(p_name text, p_token uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  clean_name text := pg_catalog.btrim(p_name);
  owner_key bytea := pg_catalog.sha256(pg_catalog.convert_to(p_token::text, 'UTF8'));
  normalized_name text;
begin
  if p_token is null or clean_name is null or clean_name !~ '^[[:alnum:]][[:alnum:] _.-]{1,39}$' then
    raise exception 'Invalid username' using errcode = '22023';
  end if;
  normalized_name := pg_catalog.lower(normalize(clean_name, NFC));
  insert into noxtez_private.reader_usernames as existing(owner_hash, username, name_key)
  values (owner_key, clean_name, normalized_name)
  on conflict (owner_hash) do update
  set username = excluded.username, name_key = excluded.name_key,
      changed_at = case when existing.username = excluded.username then existing.changed_at else now() end
  where existing.username = excluded.username or existing.changed_at <= now() - interval '7 days';
  if not found then
    raise exception 'You can change your username once every seven days.' using errcode = 'P0001';
  end if;
end;
$$;
revoke all on function public.claim_reader_username(text, uuid) from public;
grant execute on function public.claim_reader_username(text, uuid) to anon, authenticated;
commit;
