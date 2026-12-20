import { isDesktop } from "../platform";
import { webBaseUrl } from "./supabase";

export type OtpType = "signup" | "invite" | "magiclink" | "recovery" | "email_change" | "email";

export type AuthCallback =
  | { kind: "code"; code: string }
  | { kind: "tokens"; accessToken: string; refreshToken: string }
  | { kind: "otp"; tokenHash: string; type: OtpType }
  | { kind: "error"; code: string; description: string };

const OTP_TYPES: ReadonlySet<string> = new Set([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function collectParams(url: URL): URLSearchParams {
  const combined = new URLSearchParams();
  url.searchParams.forEach((value, key) => combined.set(key, value));
  const hash = url.hash.replace(/^#/, "");
  if (!hash) return combined;
  let query = "";
  const questionIndex = hash.indexOf("?");
  if (questionIndex >= 0) query = hash.slice(questionIndex + 1);
  else if (hash.includes("=")) query = hash;
  if (query) {
    new URLSearchParams(query).forEach((value, key) => combined.set(key, value));
  }
  return combined;
}

/** Reads tokens, codes or errors from an auth redirect URL (web or ply64://). */
export function parseAuthCallbackUrl(href: string): AuthCallback | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const params = collectParams(url);

  const errorCode = params.get("error") ?? params.get("error_code");
  if (errorCode) {
    return {
      kind: "error",
      code: errorCode,
      description: params.get("error_description") ?? "",
    };
  }
  const code = params.get("code");
  if (code) return { kind: "code", code };

  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (accessToken && refreshToken) return { kind: "tokens", accessToken, refreshToken };

  const tokenHash = params.get("token_hash");
  const type = params.get("type");
  if (tokenHash && type && OTP_TYPES.has(type)) {
    return { kind: "otp", tokenHash, type: type as OtpType };
  }
  return null;
}

let pendingCallback: AuthCallback | null = null;

/** Captures an auth callback from the current URL (web build) and cleans the URL. */
export function captureAuthCallbackFromUrl(): AuthCallback | null {
  if (typeof window === "undefined") return null;
  const callback = parseAuthCallbackUrl(window.location.href);
  if (!callback) return null;
  pendingCallback = callback;
  try {
    window.history.replaceState(null, "", `${window.location.pathname}#/auth/callback`);
  } catch {
    // URL cleanup is cosmetic; keep going.
  }
  return callback;
}

/** Stores a callback that arrived later (desktop deep link, second instance). */
export function enqueueExternalCallback(href: string): AuthCallback | null {
  const callback = parseAuthCallbackUrl(href);
  if (callback) pendingCallback = callback;
  return callback;
}

/** Returns and clears the pending callback. */
export function takePendingCallback(): AuthCallback | null {
  const value = pendingCallback;
  pendingCallback = null;
  return value;
}

/**
 * Where Supabase sends the user after e-mail links and OAuth.
 * Web: the public web base URL. Desktop: the ply64:// deep link.
 */
export function authRedirectUrl(): string {
  if (isDesktop()) return "ply64://auth/callback";
  if (webBaseUrl) return webBaseUrl;
  return `${window.location.origin}${window.location.pathname}`;
}

const RECOVERY_FLAG = "ply64.recoveryPending";
const RECOVERY_TTL_MS = 60 * 60 * 1000;

/** Marks that the next completed e-mail link is a password reset. */
export function markRecoveryPending(): void {
  try {
    window.localStorage.setItem(RECOVERY_FLAG, String(Date.now()));
  } catch {
    // Storage may be blocked; the reset page can still be opened by URL.
  }
}

/** Returns true once after a password reset link was requested. */
export function consumeRecoveryPending(): boolean {
  try {
    const raw = window.localStorage.getItem(RECOVERY_FLAG);
    if (!raw) return false;
    window.localStorage.removeItem(RECOVERY_FLAG);
    const at = Number(raw);
    return Number.isFinite(at) && Date.now() - at < RECOVERY_TTL_MS;
  } catch {
    return false;
  }
}
