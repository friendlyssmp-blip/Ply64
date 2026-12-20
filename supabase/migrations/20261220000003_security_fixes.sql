-- Phase 4 fixes: compare auth.refresh_tokens text columns safely and grant
-- the server-side role full access to the new tables and functions.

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

revoke all on function public.redeem_recovery_code(text) from public, anon, authenticated;
grant execute on function public.redeem_recovery_code(text) to authenticated;
revoke all on function public.revoke_my_session(uuid) from public, anon, authenticated;
grant execute on function public.revoke_my_session(uuid) to authenticated;
revoke all on function public.change_password(text, text) from public, anon, authenticated;
grant execute on function public.change_password(text, text) to authenticated;

grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
