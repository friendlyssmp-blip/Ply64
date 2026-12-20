import { en } from "../strings/en";
import type { AccountResult } from "./account";

interface ErrorLike {
  code?: string;
  message?: string;
}

/** Maps Supabase Auth error codes and messages to English UI text. */
export function describeAuthError(error: ErrorLike | null | undefined, fallback: string): string {
  const map: Record<string, string> = {
    invalid_credentials: en.auth.errors.invalidCredentials,
    email_not_confirmed: en.auth.errors.emailNotConfirmed,
    user_already_exists: en.auth.errors.alreadyRegistered,
    email_exists: en.auth.errors.alreadyRegistered,
    over_email_send_rate_limit: en.auth.errors.rateLimit,
    over_request_rate_limit: en.auth.errors.rateLimit,
    too_many_requests: en.auth.errors.rateLimit,
    weak_password: en.auth.errors.weakPassword,
    same_password: en.auth.errors.samePassword,
    otp_expired: en.auth.errors.linkExpired,
    captcha_failed: en.auth.errors.captchaFailed,
    email_address_invalid: en.auth.errors.invalidEmail,
    validation_failed: en.auth.errors.invalidEmail,
    signup_disabled: en.auth.errors.signupDisabled,
    provider_disabled: en.auth.errors.providerDisabled,
    mfa_verification_failed: en.auth.errors.invalidCode,
    mfa_challenge_expired: en.auth.errors.invalidCode,
    reauthentication_needed: en.auth.errors.reauth,
  };
  const code = error?.code ?? "";
  const mapped = map[code];
  if (mapped) return mapped;

  const lower = (error?.message ?? "").toLowerCase();
  if (lower.includes("invalid login credentials")) return en.auth.errors.invalidCredentials;
  if (lower.includes("email not confirmed")) return en.auth.errors.emailNotConfirmed;
  if (lower.includes("already registered")) return en.auth.errors.alreadyRegistered;
  if (lower.includes("rate limit")) return en.auth.errors.rateLimit;
  if (lower.includes("captcha")) return en.auth.errors.captchaFailed;
  if (lower.includes("password should be")) return en.auth.errors.weakPassword;
  return fallback;
}

/** Maps the text results of account RPC functions to English UI text. */
export function describeAccountResult(result: AccountResult | string): string {
  const map: Record<AccountResult, string> = {
    ok: en.auth.errors.ok,
    not_authenticated: en.auth.errors.notAuthenticated,
    mfa_required: en.auth.errors.mfaRequired,
    wrong_password: en.auth.errors.wrongPassword,
    same_password: en.auth.errors.samePassword,
    weak_password: en.auth.errors.weakPassword,
    invalid: en.auth.errors.generic,
    invalid_username: en.auth.errors.invalidUsername,
    invalid_display_name: en.auth.errors.invalidDisplayName,
    invalid_birth_date: en.auth.errors.invalidBirthDate,
    username_taken: en.auth.errors.usernameTaken,
    invalid_phone: en.auth.errors.invalidPhone,
    phone_in_use: en.auth.errors.phoneInUse,
    rate_limited: en.auth.errors.rateLimit,
  };
  return map[result as AccountResult] ?? en.auth.errors.generic;
}
