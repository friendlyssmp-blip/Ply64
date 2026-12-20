import { bytesToHex } from "./crypto";

export interface BreachCheckResult {
  /** True when the password appears in a known data breach. */
  breached: boolean;
  /** False when the check could not run (offline or API error). */
  checked: boolean;
}

const HIBP_RANGE_URL = "https://api.pwnedpasswords.com/range/";

/** SHA-1 hex digest, uppercase. Only the first 5 characters leave the device. */
export async function sha1HexUpper(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-1", data);
  return bytesToHex(new Uint8Array(digest)).toUpperCase();
}

/**
 * Have I Been Pwned k-anonymity check (free API, no key).
 * Sends only a 5-character SHA-1 prefix; the full password never leaves the device.
 */
export async function checkPasswordBreached(
  password: string,
  fetchImpl: typeof fetch = fetch,
): Promise<BreachCheckResult> {
  if (!password) return { breached: false, checked: false };
  try {
    const hash = await sha1HexUpper(password);
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);
    const response = await fetchImpl(`${HIBP_RANGE_URL}${prefix}`, {
      headers: { "Add-Padding": "true" },
    });
    if (!response.ok) return { breached: false, checked: false };
    const text = await response.text();
    for (const line of text.split(/\r?\n/)) {
      const [candidate, count] = line.split(":");
      if (candidate === suffix && Number(count) > 0) {
        return { breached: true, checked: true };
      }
    }
    return { breached: false, checked: true };
  } catch {
    return { breached: false, checked: false };
  }
}
