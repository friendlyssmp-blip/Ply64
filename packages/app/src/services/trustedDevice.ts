import { randomHex, sha256Hex } from "./crypto";

const TRUSTED_KEY = "ply64.trustedDevice";

interface StoredTrust {
  userId: string;
  token: string;
}

function readStoredTrust(): StoredTrust | null {
  try {
    const raw = window.localStorage.getItem(TRUSTED_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const record = parsed as Record<string, unknown>;
    if (typeof record.userId !== "string" || typeof record.token !== "string") return null;
    return { userId: record.userId, token: record.token };
  } catch {
    return null;
  }
}

/** Raw trusted-device token for this user on this device, if any. */
export function getTrustedToken(userId: string): string | null {
  const stored = readStoredTrust();
  if (!stored || stored.userId !== userId) return null;
  return stored.token;
}

export function storeTrustedToken(userId: string, token: string): void {
  try {
    window.localStorage.setItem(TRUSTED_KEY, JSON.stringify({ userId, token }));
  } catch {
    // Trusted-device recall is optional; TOTP still works.
  }
}

export function clearTrustedToken(): void {
  try {
    window.localStorage.removeItem(TRUSTED_KEY);
  } catch {
    // Ignore storage errors.
  }
}

/** New 32-byte token for a 30-day trusted device. */
export function newTrustedToken(): string {
  return randomHex(32);
}

/** SHA-256 hex hash sent to the server (the raw token stays on this device). */
export function hashTrustedToken(token: string): Promise<string> {
  return sha256Hex(token);
}
