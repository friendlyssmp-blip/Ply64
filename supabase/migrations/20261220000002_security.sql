-- Phase 4: phone field, login history, trusted devices, MFA checks,
-- recovery codes and account-security RPCs. All writes go through
-- security definer functions; tables have RLS with no direct write policy.

create table public.phone_numbers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  e164_hash text not null unique,
  masked text not null,
  country text not null default '',
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.login_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  device text not null default '',
  os text not null default '',
  ip_hash text,
  country text,
  at timestamptz not null default now()
);
create index login_events_user_at_idx on public.login_events (user_id, at desc);

create table public.trusted_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  token_hash text not null unique,
  device text not null default '',
  os text not null default '',
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  expires_at timestamptz not null
);
create index trusted_devices_user_idx on public.trusted_devices (user_id);

create table public.session_trust (
  session_id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  trusted_device_id uuid not null references public.trusted_devices (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.mfa_checks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  verified_at timestamptz not null default now()
);

create table public.recovery_codes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  code_hash text not null,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, code_hash)
);

create table public.recovery_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  at timestamptz not null default now()
);
create index recovery_attempts_user_at_idx on public.recovery_attempts (user_id, at desc);

-- ---------- helpers ----------

create or replace function public.has_totp(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth, pg_temp
as $$
  select exists (
    select 1 from auth.mfa_factors f
    where f.user_id = p_user
      and f.factor_type = 'totp'
      and f.status = 'verified'
  );
$$;

-- A session is "elevated" when the user has no verified TOTP factor, or the
-- session is aal2, or the session was opened on a trusted device.
create or replace function public.is_elevated()
returns boolean
language sql
stable
security definer
set search_path = public, auth, pg_temp
as $$
  select case
    when auth.uid() is null then false
    when not public.has_totp(auth.uid()) then true
    when coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2' then true
    else exists (
      select 1 from public.session_trust st
      where st.user_id = auth.uid()
        and st.session_id = nullif(auth.jwt() ->> 'session_id', '')::uuid
        and st.expires_at > now()
    )
  end;
$$;

-- Fresh 2FA check: true when the user has no TOTP, or verified a code in the
-- last 10 minutes. Required for sensitive actions.
create or replace function public.fresh_mfa()
returns boolean
language sql
stable
security definer
set search_path = public, auth, pg_temp
as $$
  select case
    when auth.uid() is null then false
    when not public.has_totp(auth.uid()) then true
    else exists (
      select 1 from public.mfa_checks c
      where c.user_id = auth.uid() and c.verified_at > now() - interval '10 minutes'
    )
  end;
$$;

create or replace function public.record_mfa_check()
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return false; end if;
  if coalesce(auth.jwt() ->> 'aal', 'aal1') <> 'aal2' then return false; end if;
  insert into public.mfa_checks (user_id, verified_at)
  values (uid, now())
  on conflict (user_id) do update set verified_at = excluded.verified_at;
  return true;
end;
$$;

-- ---------- login history ----------

create or replace function public.record_login_event(p_device text, p_os text)
returns void
language plpgsql
security definer
set search_path = public, auth, extensions, pg_temp
as $$
declare
  uid uuid := auth.uid();
  headers jsonb := '{}'::jsonb;
  ip text;
  country text;
  iph text;
begin
  if uid is null then return; end if;
  if exists (
    select 1 from public.login_events e
    where e.user_id = uid and e.at > now() - interval '10 minutes'
  ) then
    return;
  end if;
  begin
    headers := coalesce(current_setting('request.headers', true)::jsonb, '{}'::jsonb);
  exception when others then
    headers := '{}'::jsonb;
  end;
  ip := nullif(btrim(coalesce(
    headers ->> 'cf-connecting-ip',
    split_part(coalesce(headers ->> 'x-forwarded-for', ''), ',', 1)
  )), '');
  if ip is not null then
    iph := encode(extensions.digest('ply64-ip-v1:' || ip, 'sha256'), 'hex');
  end if;
  country := nullif(btrim(coalesce(headers ->> 'cf-ipcountry', '')), '');
  if country is not null and length(country) > 2 then
    country := null;
  end if;
  insert into public.login_events (user_id, device, os, ip_hash, country)
  values (uid, left(coalesce(p_device, ''), 60), left(coalesce(p_os, ''), 60), iph, country);
end;
$$;

-- ---------- trusted devices ----------

create or replace function public.register_trusted_device(p_token_hash text, p_device text, p_os text)
returns uuid
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
  new_id uuid;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if coalesce(auth.jwt() ->> 'aal', 'aal1') <> 'aal2' then raise exception 'mfa_required'; end if;
  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then raise exception 'invalid_token'; end if;
  delete from public.trusted_devices where user_id = uid and expires_at <= now();
  insert into public.trusted_devices (user_id, token_hash, device, os, expires_at)
  values (uid, p_token_hash, left(coalesce(p_device, ''), 60), left(coalesce(p_os, ''), 60), now() + interval '30 days')
  returning id into new_id;
  return new_id;
end;
$$;

create or replace function public.claim_trusted_device(p_token_hash text)
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
  sid uuid;
  dev public.trusted_devices%rowtype;
begin
  if uid is null then return false; end if;
  if coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2' then return true; end if;
  sid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
  if sid is null or p_token_hash is null then return false; end if;
  select * into dev
  from public.trusted_devices
  where user_id = uid and token_hash = p_token_hash and expires_at > now();
  if not found then return false; end if;
  update public.trusted_devices set last_used_at = now() where id = dev.id;
  insert into public.session_trust (session_id, user_id, trusted_device_id, expires_at)
  values (sid, uid, dev.id, dev.expires_at)
  on conflict (session_id) do update
    set trusted_device_id = excluded.trusted_device_id,
        expires_at = excluded.expires_at;
  return true;
end;
$$;

create or replace function public.revoke_trusted_devices()
returns integer
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
  removed integer := 0;
begin
  if uid is null then return 0; end if;
  delete from public.trusted_devices where user_id = uid;
  get diagnostics removed = row_count;
  return removed;
end;
$$;

-- ---------- phone field ----------

create or replace function public.save_phone(p_e164 text)
returns text
language plpgsql
security definer
set search_path = public, auth, extensions, pg_temp
as $$
declare
  uid uuid := auth.uid();
  h text;
  m text;
begin
  if uid is null then return 'not_authenticated'; end if;
  if not public.fresh_mfa() then return 'mfa_required'; end if;
  if p_e164 is null or p_e164 !~ '^\+[1-9][0-9]{6,14}$' then return 'invalid_phone'; end if;
  h := encode(extensions.digest('ply64-phone-v1:' || p_e164, 'sha256'), 'hex');
  m := left(p_e164, 2) || ' •••• ' || right(p_e164, 2);
  begin
    insert into public.phone_numbers (user_id, e164_hash, masked, country, verified)
    values (uid, h, m, left(p_e164, 2), false)
    on conflict (user_id) do update
      set e164_hash = excluded.e164_hash,
          masked = excluded.masked,
          country = excluded.country,
          verified = false,
          created_at = now();
  exception when unique_violation then
    return 'phone_in_use';
  end;
  return 'ok';
end;
$$;

create or replace function public.delete_phone()
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then return false; end if;
  delete from public.phone_numbers where user_id = uid;
  return found;
end;
$$;

-- ---------- recovery codes ----------

create or replace function public.store_recovery_codes(p_hashes text[])
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return false; end if;
  if coalesce(auth.jwt() ->> 'aal', 'aal1') <> 'aal2' then return false; end if;
  if not public.has_totp(uid) then return false; end if;
  if p_hashes is null or array_length(p_hashes, 1) is null or array_length(p_hashes, 1) > 20 then
    return false;
  end if;
  if exists (select 1 from unnest(p_hashes) as h where h is null or h !~ '^[0-9a-f]{64}$') then
    return false;
  end if;
  delete from public.recovery_codes where user_id = uid;
  insert into public.recovery_codes (user_id, code_hash)
  select uid, h from (select distinct h from unnest(p_hashes) as h) s;
  return true;
end;
$$;

create or replace function public.recovery_codes_remaining()
returns integer
language plpgsql
stable
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
  remaining integer := 0;
begin
  if uid is null then return 0; end if;
  select count(*)::integer into remaining
  from public.recovery_codes
  where user_id = uid and used_at is null;
  return remaining;
end;
$$;

create or replace function public.redeem_recovery_code(p_hash text)
returns text
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
  sid uuid;
  code_id bigint;
begin
  if uid is null then return 'not_authenticated'; end if;
  delete from public.recovery_attempts where user_id = uid and at < now() - interval '1 day';
  if (
    select count(*) from public.recovery_attempts
    where user_id = uid and at > now() - interval '15 minutes'
  ) >= 8 then
    return 'rate_limited';
  end if;
  insert into public.recovery_attempts (user_id) values (uid);
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then return 'invalid'; end if;
  select rc.id into code_id
  from public.recovery_codes rc
  where rc.user_id = uid and rc.code_hash = p_hash and rc.used_at is null
  limit 1;
  if code_id is null then return 'invalid'; end if;

  sid := nullif(auth.jwt() ->> 'session_id', '')::uuid;

  -- A recovery code resets second-factor state: TOTP factors, trusted devices
  -- and the remaining recovery codes are removed. The user enrolls 2FA again.
  delete from auth.mfa_challenges
    where factor_id in (select id from auth.mfa_factors where user_id = uid);
  delete from auth.mfa_factors where user_id = uid;
  delete from public.recovery_codes where user_id = uid;
  delete from public.recovery_attempts where user_id = uid;
  delete from public.session_trust where user_id = uid;
  delete from public.trusted_devices where user_id = uid;
  delete from public.mfa_checks where user_id = uid;
  delete from auth.refresh_tokens where user_id::text = uid::text and (sid is null or session_id::text <> sid::text);
  delete from auth.sessions where user_id::text = uid::text and (sid is null or id <> sid);
  return 'ok';
end;
$$;

-- ---------- sessions ----------

create or replace function public.list_my_sessions()
returns table (
  id uuid,
  created_at timestamptz,
  updated_at timestamptz,
  user_agent text,
  aal text,
  is_current boolean
)
language plpgsql
stable
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
  sid uuid;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if not public.fresh_mfa() then raise exception 'mfa_required'; end if;
  sid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
  return query
    select
      s.id,
      s.created_at,
      coalesce(s.updated_at, s.created_at) as updated_at,
      coalesce(s.user_agent, '')::text as user_agent,
      s.aal::text as aal,
      (s.id = sid) as is_current
    from auth.sessions s
    where s.user_id = uid
    order by coalesce(s.updated_at, s.created_at) desc
    limit 25;
end;
$$;

create or replace function public.revoke_my_session(p_session_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
  removed integer := 0;
begin
  if uid is null or p_session_id is null then return false; end if;
  delete from auth.refresh_tokens where user_id::text = uid::text and session_id::text = p_session_id::text;
  delete from auth.sessions where user_id::text = uid::text and id = p_session_id;
  get diagnostics removed = row_count;
  delete from public.session_trust where user_id = uid and session_id = p_session_id;
  return removed > 0;
end;
$$;

-- ---------- profile, password, deletion ----------

create or replace function public.update_profile(p_username text, p_display_name text, p_birth_date date)
returns text
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
  uname text;
begin
  if uid is null then return 'not_authenticated'; end if;
  if not public.is_elevated() then return 'mfa_required'; end if;
  uname := btrim(coalesce(p_username, ''));
  if not public.username_is_allowed(uname) then return 'invalid_username'; end if;
  if p_display_name is not null and length(btrim(p_display_name)) > 40 then
    return 'invalid_display_name';
  end if;
  if p_birth_date is not null and p_birth_date > (current_date - interval '13 years')::date then
    return 'invalid_birth_date';
  end if;
  begin
    update public.profiles
      set username = uname,
          display_name = left(btrim(coalesce(p_display_name, '')), 40),
          birth_date = p_birth_date
      where id = uid;
  exception when unique_violation then
    return 'username_taken';
  end;
  return 'ok';
end;
$$;

create or replace function public.change_password(p_current text, p_new text)
returns text
language plpgsql
security definer
set search_path = public, auth, extensions, pg_temp
as $$
declare
  uid uuid := auth.uid();
  sid uuid;
  stored text;
begin
  if uid is null then return 'not_authenticated'; end if;
  if not public.fresh_mfa() then return 'mfa_required'; end if;
  if p_current is null or p_new is null then return 'invalid'; end if;
  if length(p_new) < 10 or length(p_new) > 128 then return 'weak_password'; end if;
  if p_current = p_new then return 'same_password'; end if;
  select u.encrypted_password into stored from auth.users u where u.id = uid;
  if stored is null or extensions.crypt(p_current, stored) <> stored then
    return 'wrong_password';
  end if;
  update auth.users
    set encrypted_password = extensions.crypt(p_new, extensions.gen_salt('bf', 10))
    where id = uid;
  sid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
  delete from auth.refresh_tokens where user_id::text = uid::text and (sid is null or session_id::text <> sid::text);
  delete from auth.sessions where user_id::text = uid::text and (sid is null or id <> sid);
  delete from public.session_trust where user_id = uid and (sid is null or session_id <> sid);
  return 'ok';
end;
$$;

create or replace function public.request_account_deletion(p_password text)
returns text
language plpgsql
security definer
set search_path = public, auth, extensions, pg_temp
as $$
declare
  uid uuid := auth.uid();
  stored text;
begin
  if uid is null then return 'not_authenticated'; end if;
  if not public.fresh_mfa() then return 'mfa_required'; end if;
  select u.encrypted_password into stored from auth.users u where u.id = uid;
  if stored is null or extensions.crypt(coalesce(p_password, ''), stored) <> stored then
    return 'wrong_password';
  end if;
  update public.profiles set deletion_requested_at = now() where id = uid;
  return 'ok';
end;
$$;

create or replace function public.cancel_account_deletion()
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then return false; end if;
  update public.profiles set deletion_requested_at = null where id = uid;
  return found;
end;
$$;

-- ---------- RLS and grants ----------

alter table public.phone_numbers enable row level security;
alter table public.login_events enable row level security;
alter table public.trusted_devices enable row level security;
alter table public.session_trust enable row level security;
alter table public.mfa_checks enable row level security;
alter table public.recovery_codes enable row level security;
alter table public.recovery_attempts enable row level security;

create policy phone_numbers_select_own on public.phone_numbers
  for select to authenticated
  using (user_id = auth.uid() and public.fresh_mfa());

create policy login_events_select_own on public.login_events
  for select to authenticated
  using (user_id = auth.uid() and public.fresh_mfa());

create policy trusted_devices_select_own on public.trusted_devices
  for select to authenticated
  using (user_id = auth.uid() and public.fresh_mfa());

revoke all on public.phone_numbers, public.login_events, public.trusted_devices,
  public.session_trust, public.mfa_checks, public.recovery_codes, public.recovery_attempts
  from anon, authenticated;
grant select on public.phone_numbers, public.login_events, public.trusted_devices to authenticated;

revoke all on function public.has_totp(uuid) from public, anon, authenticated;
grant execute on function public.has_totp(uuid) to authenticated;
revoke all on function public.is_elevated() from public, anon, authenticated;
grant execute on function public.is_elevated() to authenticated;
revoke all on function public.fresh_mfa() from public, anon, authenticated;
grant execute on function public.fresh_mfa() to authenticated;

revoke all on function public.record_mfa_check() from public, anon, authenticated;
revoke all on function public.record_login_event(text, text) from public, anon, authenticated;
revoke all on function public.register_trusted_device(text, text, text) from public, anon, authenticated;
revoke all on function public.claim_trusted_device(text) from public, anon, authenticated;
revoke all on function public.revoke_trusted_devices() from public, anon, authenticated;
revoke all on function public.save_phone(text) from public, anon, authenticated;
revoke all on function public.delete_phone() from public, anon, authenticated;
revoke all on function public.store_recovery_codes(text[]) from public, anon, authenticated;
revoke all on function public.recovery_codes_remaining() from public, anon, authenticated;
revoke all on function public.redeem_recovery_code(text) from public, anon, authenticated;
revoke all on function public.list_my_sessions() from public, anon, authenticated;
revoke all on function public.revoke_my_session(uuid) from public, anon, authenticated;
revoke all on function public.update_profile(text, text, date) from public, anon, authenticated;
revoke all on function public.change_password(text, text) from public, anon, authenticated;
revoke all on function public.request_account_deletion(text) from public, anon, authenticated;
revoke all on function public.cancel_account_deletion() from public, anon, authenticated;

grant execute on function public.record_mfa_check() to authenticated;
grant execute on function public.record_login_event(text, text) to authenticated;
grant execute on function public.register_trusted_device(text, text, text) to authenticated;
grant execute on function public.claim_trusted_device(text) to authenticated;
grant execute on function public.revoke_trusted_devices() to authenticated;
grant execute on function public.save_phone(text) to authenticated;
grant execute on function public.delete_phone() to authenticated;
grant execute on function public.store_recovery_codes(text[]) to authenticated;
grant execute on function public.recovery_codes_remaining() to authenticated;
grant execute on function public.redeem_recovery_code(text) to authenticated;
grant execute on function public.list_my_sessions() to authenticated;
grant execute on function public.revoke_my_session(uuid) to authenticated;
grant execute on function public.update_profile(text, text, date) to authenticated;
grant execute on function public.change_password(text, text) to authenticated;
grant execute on function public.request_account_deletion(text) to authenticated;
grant execute on function public.cancel_account_deletion() to authenticated;

-- Server-side key (used only by trusted server scripts) needs full access.
grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
