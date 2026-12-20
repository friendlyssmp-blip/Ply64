import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const rawUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

/** Cloudflare Turnstile site key. Empty means the captcha is not shown. */
export const turnstileSiteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY ?? "").trim();

/** Public web base URL used in e-mail links (falls back to the current page). */
export const webBaseUrl = (import.meta.env.VITE_WEB_BASE_URL ?? "").trim();

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** True when the build has a Supabase URL and a public client key. */
export const isSupabaseConfigured = isHttpUrl(rawUrl) && anonKey.length >= 20;

let client: SupabaseClient | null = null;

/** Returns the shared Supabase client. Throws when the env values are missing. */
export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  }
  if (!client) {
    client = createClient(rawUrl, anonKey, {
      auth: {
        flowType: "pkce",
        detectSessionInUrl: false,
        persistSession: true,
        autoRefreshToken: true,
        storageKey: "ply64.auth",
      },
    });
  }
  return client;
}
