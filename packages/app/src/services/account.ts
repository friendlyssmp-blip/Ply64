import { getSupabase } from "./supabase";

/** Result text codes returned by the account RPC functions (see supabase/migrations). */
export type AccountResult =
  | "ok"
  | "not_authenticated"
  | "mfa_required"
  | "wrong_password"
  | "same_password"
  | "weak_password"
  | "invalid"
  | "invalid_username"
  | "invalid_display_name"
  | "invalid_birth_date"
  | "username_taken"
  | "invalid_phone"
  | "phone_in_use"
  | "rate_limited";

export interface AccountProfile {
  id: string;
  username: string;
  display_name: string;
  birth_date: string | null;
  chat_enabled: boolean;
  deletion_requested_at: string | null;
  created_at: string;
}

export const PROFILE_COLUMNS =
  "id, username, display_name, birth_date, chat_enabled, deletion_requested_at, created_at";

export interface LoginEventRow {
  id: number;
  device: string;
  os: string;
  country: string | null;
  at: string;
}

export interface SessionRow {
  id: string;
  created_at: string;
  updated_at: string;
  user_agent: string;
  aal: string;
  is_current: boolean;
}

export interface TrustedDeviceRow {
  id: string;
  device: string;
  os: string;
  created_at: string;
  last_used_at: string | null;
  expires_at: string;
}

export interface PhoneRow {
  masked: string;
  country: string;
  verified: boolean;
  created_at: string;
}

function rpcError(error: { message?: string } | null): Error {
  return new Error(error?.message ?? "request_failed");
}

function asResult(data: unknown): AccountResult {
  return typeof data === "string" ? (data as AccountResult) : "invalid";
}

export async function isUsernameAvailable(username: string): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("is_username_available", { p_username: username });
  if (error) return true;
  return data === true;
}

export async function isFreshMfa(): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("fresh_mfa");
  if (error) return false;
  return data === true;
}

export async function recordMfaCheck(): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("record_mfa_check");
  return !error && data === true;
}

export async function recordLoginEvent(device: string, os: string): Promise<void> {
  await getSupabase().rpc("record_login_event", { p_device: device, p_os: os });
}

export async function claimTrustedDevice(tokenHash: string): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("claim_trusted_device", { p_token_hash: tokenHash });
  return !error && data === true;
}

export async function registerTrustedDevice(
  tokenHash: string,
  device: string,
  os: string,
): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("register_trusted_device", {
    p_token_hash: tokenHash,
    p_device: device,
    p_os: os,
  });
  return !error && typeof data === "string";
}

export async function revokeTrustedDevices(): Promise<number> {
  const { data, error } = await getSupabase().rpc("revoke_trusted_devices");
  if (error) return 0;
  return typeof data === "number" ? data : 0;
}

export async function listTrustedDevices(): Promise<TrustedDeviceRow[]> {
  const { data, error } = await getSupabase()
    .from("trusted_devices")
    .select("id, device, os, created_at, last_used_at, expires_at")
    .order("created_at", { ascending: false });
  if (error) throw rpcError(error);
  return (data ?? []) as TrustedDeviceRow[];
}

export async function listLoginEvents(limit = 20): Promise<LoginEventRow[]> {
  const { data, error } = await getSupabase()
    .from("login_events")
    .select("id, device, os, country, at")
    .order("at", { ascending: false })
    .limit(limit);
  if (error) throw rpcError(error);
  return (data ?? []) as LoginEventRow[];
}

export async function listMySessions(): Promise<SessionRow[]> {
  const { data, error } = await getSupabase().rpc("list_my_sessions");
  if (error) throw rpcError(error);
  return (data ?? []) as SessionRow[];
}

export async function revokeMySession(sessionId: string): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("revoke_my_session", { p_session_id: sessionId });
  return !error && data === true;
}

export async function getMyPhone(): Promise<PhoneRow | null> {
  const { data, error } = await getSupabase()
    .from("phone_numbers")
    .select("masked, country, verified, created_at")
    .maybeSingle();
  if (error) return null;
  return (data as PhoneRow | null) ?? null;
}

export async function savePhone(e164: string): Promise<AccountResult> {
  const { data, error } = await getSupabase().rpc("save_phone", { p_e164: e164 });
  if (error) throw rpcError(error);
  return asResult(data);
}

export async function deletePhone(): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("delete_phone");
  return !error && data === true;
}

export async function storeRecoveryCodes(hashes: string[]): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("store_recovery_codes", { p_hashes: hashes });
  return !error && data === true;
}

export async function recoveryCodesRemaining(): Promise<number> {
  const { data, error } = await getSupabase().rpc("recovery_codes_remaining");
  if (error) return 0;
  return typeof data === "number" ? data : 0;
}

export async function redeemRecoveryCode(hash: string): Promise<AccountResult> {
  const { data, error } = await getSupabase().rpc("redeem_recovery_code", { p_hash: hash });
  if (error) throw rpcError(error);
  return asResult(data);
}

export async function updateProfile(input: {
  username: string;
  displayName: string;
  birthDate: string | null;
}): Promise<AccountResult> {
  const { data, error } = await getSupabase().rpc("update_profile", {
    p_username: input.username,
    p_display_name: input.displayName,
    p_birth_date: input.birthDate,
  });
  if (error) throw rpcError(error);
  return asResult(data);
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<AccountResult> {
  const { data, error } = await getSupabase().rpc("change_password", {
    p_current: currentPassword,
    p_new: newPassword,
  });
  if (error) throw rpcError(error);
  return asResult(data);
}

export async function requestAccountDeletion(password: string): Promise<AccountResult> {
  const { data, error } = await getSupabase().rpc("request_account_deletion", { p_password: password });
  if (error) throw rpcError(error);
  return asResult(data);
}

export async function cancelAccountDeletion(): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("cancel_account_deletion");
  return !error && data === true;
}

export async function setChatEnabled(enabled: boolean): Promise<boolean> {
  const { data: userData } = await getSupabase().auth.getUser();
  const userId = userData.user?.id;
  if (!userId) return false;
  const { error } = await getSupabase().from("profiles").update({ chat_enabled: enabled }).eq("id", userId);
  return !error;
}
