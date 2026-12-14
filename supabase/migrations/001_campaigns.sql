create table public.g27_campaigns (
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id text not null,
  primary key(user_id, project_id),
  revision integer not null check (revision >= 0),
  state jsonb not null
);
alter table public.g27_campaigns enable row level security;
create policy read_own_campaign on public.g27_campaigns for select to authenticated using (auth.uid() = user_id);
grant select on public.g27_campaigns to authenticated;
grant select, insert, update on public.g27_campaigns to service_role;

create function public.g27_write_campaign(owner_id uuid, target_project text, old_rev integer, next_rev integer, next_state jsonb)
returns boolean language plpgsql set search_path = '' as $$
begin
  if next_rev <> old_rev + 1 then return false; end if;
  update public.g27_campaigns set revision = next_rev, state = next_state
    where user_id = owner_id and project_id = target_project and revision = old_rev;
  if found then return true; end if;
  if old_rev <> 0 then return false; end if;
  insert into public.g27_campaigns(user_id, project_id, revision, state) values(owner_id, target_project, next_rev, next_state)
    on conflict (user_id,project_id) do nothing;
  return found;
end;
$$;
revoke all on function public.g27_write_campaign(uuid,text,integer,integer,jsonb) from public, anon, authenticated;
grant execute on function public.g27_write_campaign(uuid,text,integer,integer,jsonb) to service_role;
