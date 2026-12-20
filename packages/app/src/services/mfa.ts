import * as QRCode from "qrcode";
import { formatRecoveryCode, generateRecoveryCodes } from "@ply64/core/validators";
import { randomBytes, sha256Hex } from "./crypto";
import { registerTrustedDevice, storeRecoveryCodes } from "./account";
import { currentDevice } from "./device";
import { getSupabase } from "./supabase";
import {
  clearTrustedToken,
  getTrustedToken,
  hashTrustedToken,
  newTrustedToken,
  storeTrustedToken,
} from "./trustedDevice";

export { clearTrustedToken, getTrustedToken };

export interface TotpEnrollment {
  factorId: string;
  secret: string;
  uri: string;
  qrDataUrl: string;
}

/** otpauth URI for authenticator apps (SHA-1, 6 digits, 30 s). */
export function buildOtpauthUri(secret: string, account: string): string {
  const issuer = "Ply64";
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(account)}`;
  return `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
}

/** Starts TOTP enrollment and renders the QR code locally from the URI. */
export async function startTotpEnrollment(): Promise<TotpEnrollment> {
  const supabase = getSupabase();
  const { data: userData } = await supabase.auth.getUser();
  const email = userData.user?.email ?? "player";
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    issuer: "Ply64",
    friendlyName: `Ply64 authenticator ${new Date().toISOString().slice(0, 10)}`,
  });
  if (error || !data) throw error ?? new Error("enroll_failed");
  const uri = buildOtpauthUri(data.totp.secret, email);
  const qrDataUrl = await QRCode.toDataURL(uri, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 224,
  });
  return { factorId: data.id, secret: data.totp.secret, uri, qrDataUrl };
}

/** Challenges a factor with a 6-digit code. On success the session becomes aal2. */
export async function verifyTotp(factorId: string, code: string): Promise<boolean> {
  const { error } = await getSupabase().auth.mfa.challengeAndVerify({ factorId, code });
  return !error;
}

export async function unenrollTotp(factorId: string): Promise<boolean> {
  const { error } = await getSupabase().auth.mfa.unenroll({ factorId });
  return !error;
}

export async function listTotpFactorIds(): Promise<string[]> {
  const { data, error } = await getSupabase().auth.mfa.listFactors();
  if (error || !data) return [];
  return data.all
    .filter((factor) => factor.factor_type === "totp" && factor.status === "verified")
    .map((factor) => factor.id);
}

/** Generates 10 recovery codes, stores only their SHA-256 hashes, returns the readable codes. */
export async function generateAndStoreRecoveryCodes(): Promise<string[]> {
  const codes = generateRecoveryCodes(randomBytes);
  const hashes = await Promise.all(codes.map((code) => sha256Hex(code)));
  const stored = await storeRecoveryCodes(hashes);
  if (!stored) throw new Error("recovery_codes_not_stored");
  return codes.map(formatRecoveryCode);
}

/** Creates a new 30-day trusted-device token and registers its hash on the server. */
export async function trustThisDevice(userId: string): Promise<boolean> {
  const token = newTrustedToken();
  const hash = await hashTrustedToken(token);
  const info = currentDevice();
  const ok = await registerTrustedDevice(hash, info.device, info.os);
  if (ok) storeTrustedToken(userId, token);
  return ok;
}
