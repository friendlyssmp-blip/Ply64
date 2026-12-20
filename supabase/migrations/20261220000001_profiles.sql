-- Phase 4: profiles, public profile view and new-user trigger.
-- Every table has row level security. Private rows are readable by their owner only.

create extension if not exists pgcrypto with schema extensions;

-- Username policy: 3-20 chars [A-Za-z0-9_-], reserved names and a basic profanity filter.
create or replace function public.username_is_allowed(p_username text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select p_username is not null
    and p_username ~ '^[A-Za-z0-9_-]{3,20}$'
    and lower(p_username) <> all (array[
      'admin', 'administrator', 'ply64', 'support', 'moderator', 'mod', 'root',
      'system', 'staff', 'official', 'help', 'security', 'owner', 'guest',
      'bot', 'api', 'www', 'mail', 'null', 'undefined'
    ])
    and lower(p_username) !~ '(fuck|shit|bitch|cunt|dick|pussy|whore|slut|nigger|nigga|faggot|puta|puto|mierda|pendej|cabron|joder|verga|zorra|marica|maricon|chinga|culero|piruja)';
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  display_name text not null default '',
  avatar_url text,
  banner_url text,
  bio text not null default '',
  country text,
  privacy jsonb not null default '{"public_profile": true}'::jsonb,
  birth_date date,
  chat_enabled boolean not null default true,
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (public.username_is_allowed(username)),
  constraint profiles_display_name_len check (char_length(display_name) <= 40),
  constraint profiles_bio_len check (char_length(bio) <= 300)
);

create unique index profiles_username_lower_idx on public.profiles (lower(username));

-- Creates the private profile row when Supabase Auth creates a user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  uname text;
  bdate date;
  chat boolean := true;
  attempt integer := 0;
begin
  uname := btrim(coalesce(new.raw_user_meta_data ->> 'username', ''));
  if not public.username_is_allowed(uname) then
    uname := 'player_' || substr(replace(new.id::text, '-', ''), 1, 10);
  end if;

  begin
    bdate := nullif(new.raw_user_meta_data ->> 'birth_date', '')::date;
  exception when others then
    bdate := null;
  end;
  if bdate is not null and bdate > (current_date - interval '13 years')::date then
    bdate := null;
  end if;

  begin
    chat := coalesce((new.raw_user_meta_data ->> 'chat_enabled')::boolean, true);
  exception when others then
    chat := true;
  end;
  -- Chat is off by default for players under 18.
  if bdate is not null and bdate > (current_date - interval '18 years')::date then
    chat := false;
  end if;

  loop
    begin
      insert into public.profiles (id, username, display_name, birth_date, chat_enabled)
      values (
        new.id,
        uname,
        left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''), uname), 40),
        bdate,
        chat
      );
      exit;
    exception when unique_violation then
      attempt := attempt + 1;
      if attempt > 5 then
        raise;
      end if;
      uname := 'player_' || substr(replace(new.id::text, '-', ''), 1, 8) || attempt::text;
    end;
  end loop;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keeps updated_at fresh and keeps chat off for players under 18.
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  if new.birth_date is not null
    and new.birth_date > (current_date - interval '18 years')::date then
    new.chat_enabled := false;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_update on public.profiles;
create trigger profiles_guard_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Public profile data: limited columns only, no private fields.
create or replace view public.public_profiles
with (security_barrier = true) as
select
  p.id,
  p.username,
  p.display_name,
  p.avatar_url,
  p.country,
  p.created_at
from public.profiles p
where coalesce((p.privacy ->> 'public_profile')::boolean, true);

-- Sign-up helper: is this username free? (reserved names count as taken)
create or replace function public.is_username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.username_is_allowed(btrim(coalesce(p_username, '')))
    and not exists (
      select 1 from public.profiles p
      where lower(p.username) = lower(btrim(coalesce(p_username, '')))
    );
$$;

alter table public.profiles enable row level security;

create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = auth.uid());

create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

revoke all on public.profiles from anon, authenticated;
grant select, update on public.profiles to authenticated;
revoke all on public.public_profiles from anon, authenticated;
grant select on public.public_profiles to anon, authenticated;

revoke all on function public.username_is_allowed(text) from public, anon, authenticated;
grant execute on function public.username_is_allowed(text) to authenticated;
revoke all on function public.is_username_available(text) from public, anon, authenticated;
grant execute on function public.is_username_available(text) to anon, authenticated;
