\set ON_ERROR_STOP on
begin;
create role anon;
create role authenticated;
create role service_role bypassrls;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema auth to authenticated;
\ir ../supabase/migrations/001_campaigns.sql

insert into auth.users values
  ('00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000002');
set local role service_role;
do $$
begin
  if not public.g27_write_campaign('00000000-0000-0000-0000-000000000001','G-27',0,1,'{"xp":25}') then
    raise exception 'expected first insert';
  end if;
  if public.g27_write_campaign('00000000-0000-0000-0000-000000000001','G-27',0,1,'{"xp":50}') then
    raise exception 'stale write accepted';
  end if;
  if not public.g27_write_campaign('00000000-0000-0000-0000-000000000001','MOST-1',0,1,'{"xp":0}') then
    raise exception 'second project was not isolated';
  end if;
end $$;

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
do $$
begin
  if (select count(*) from public.g27_campaigns) <> 2 then
    raise exception 'owner should see both projects';
  end if;
  if (select state->>'xp' from public.g27_campaigns where project_id='G-27') <> '25' then
    raise exception 'stale write overwrote state';
  end if;
  begin
    perform public.g27_write_campaign('00000000-0000-0000-0000-000000000001','G-27',1,2,'{}');
    raise exception 'authenticated role can bypass server';
  exception when insufficient_privilege then null;
  end;
end $$;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
do $$
begin
  if (select count(*) from public.g27_campaigns) <> 0 then
    raise exception 'cross-account read';
  end if;
end $$;

reset role;
delete from auth.users where id='00000000-0000-0000-0000-000000000001';
do $$
begin
  if exists (select from public.g27_campaigns) then
    raise exception 'account deletion left campaigns';
  end if;
end $$;
rollback;
