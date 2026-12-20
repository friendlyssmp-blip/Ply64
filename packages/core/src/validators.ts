import { z } from "zod";
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";

/** Account input rules shared by the client and by tests. */

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
export const USERNAME_PATTERN = /^[A-Za-z0-9_-]{3,20}$/;

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;

export const DISPLAY_NAME_MAX = 40;

export const RESERVED_USERNAMES: ReadonlySet<string> = new Set([
  "admin",
  "administrator",
  "ply64",
  "support",
  "moderator",
  "mod",
  "root",
  "system",
  "staff",
  "official",
  "help",
  "security",
  "owner",
  "guest",
  "bot",
  "api",
  "www",
  "mail",
  "null",
  "undefined",
]);

const PROFANITY_PATTERN =
  /(fuck|shit|bitch|cunt|dick|pussy|whore|slut|nigger|nigga|faggot|puta|puto|mierda|pendej|cabron|joder|verga|zorra|marica|maricon|chinga|culero|piruja)/i;

export type UsernameProblem = "format" | "reserved" | "profanity";

/** Returns the first rule a username breaks, or null when it is valid. */
export function checkUsername(value: string): UsernameProblem | null {
  if (!USERNAME_PATTERN.test(value)) return "format";
  const lower = value.toLowerCase();
  if (RESERVED_USERNAMES.has(lower)) return "reserved";
  if (PROFANITY_PATTERN.test(lower)) return "profanity";
  return null;
}

export const usernameSchema = z
  .string()
  .trim()
  .refine((value) => checkUsername(value) === null, { error: "invalid_username" });

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(254)
  .regex(EMAIL_PATTERN, { error: "invalid_email" });

export const displayNameSchema = z.string().trim().max(DISPLAY_NAME_MAX);

export type PasswordProblem = "too_short" | "too_long";

export function checkPassword(value: string): PasswordProblem | null {
  if (value.length < PASSWORD_MIN) return "too_short";
  if (value.length > PASSWORD_MAX) return "too_long";
  return null;
}

export const passwordSchema = z
  .string()
  .refine((value) => checkPassword(value) === null, { error: "invalid_password" });

export type PasswordStrengthLabel = "veryWeak" | "weak" | "fair" | "good" | "strong";

export interface PasswordStrength {
  /** 0 (very weak) to 4 (strong). */
  score: 0 | 1 | 2 | 3 | 4;
  label: PasswordStrengthLabel;
  hasLength: boolean;
  hasVariety: boolean;
  looksCommon: boolean;
}

const COMMON_PASSWORDS: ReadonlySet<string> = new Set([
  "password",
  "password1",
  "password123",
  "passw0rd",
  "1234567890",
  "12345678910",
  "qwertyuiop",
  "qwerty1234",
  "iloveyou",
  "letmein123",
  "welcome123",
  "administrator",
  "chesschess",
  "chess12345",
  "contraseña",
  "contrasena",
  "holahola",
  "abc1234567",
]);

function looksCommon(password: string): boolean {
  const lower = password.toLowerCase();
  if (COMMON_PASSWORDS.has(lower)) return true;
  if (/^(.)\1+$/.test(lower)) return true;
  if (/^(1234|abcd|qwer|asdf|zxcv)/i.test(lower)) return true;
  if (/(1234|abcd|qwer|asdf)/i.test(lower)) return true;
  return false;
}

/** Local strength estimate. Used only for UI feedback; HIBP adds a breach check. */
export function measurePasswordStrength(password: string): PasswordStrength {
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((re) =>
    re.test(password),
  ).length;
  const hasLength = password.length >= PASSWORD_MIN;
  const hasVariety = classes >= 3;
  const common = looksCommon(password);

  let score = 0;
  if (password.length >= 8) score += 1;
  if (hasLength) score += 1;
  if (password.length >= 14) score += 1;
  if (hasVariety) score += 1;
  if (password.length >= 16 && classes >= 3) score += 1;
  if (common) score = Math.min(score, 1);
  if (password.length < PASSWORD_MIN) score = Math.min(score, 1);

  const clamped = Math.max(0, Math.min(4, score)) as 0 | 1 | 2 | 3 | 4;
  const labels: PasswordStrengthLabel[] = ["veryWeak", "weak", "fair", "good", "strong"];
  return { score: clamped, label: labels[clamped] ?? "veryWeak", hasLength, hasVariety, looksCommon: common };
}

/** Parses YYYY-MM-DD strictly (rejects 2024-02-31). */
export function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

/** Full years between a birth date and a reference day (UTC). */
export function ageFromBirthDate(birth: Date, today: Date): number {
  const b = { y: birth.getUTCFullYear(), m: birth.getUTCMonth(), d: birth.getUTCDate() };
  const t = { y: today.getUTCFullYear(), m: today.getUTCMonth(), d: today.getUTCDate() };
  let age = t.y - b.y;
  if (t.m < b.m || (t.m === b.m && t.d < b.d)) age -= 1;
  return age;
}

export const MIN_AGE = 13;
export const ADULT_AGE = 18;

export type BirthDateProblem = "format" | "future" | "too_young";

export function checkBirthDate(iso: string, today: Date = new Date()): BirthDateProblem | null {
  const date = parseIsoDate(iso);
  if (!date) return "format";
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  if (date.getTime() > todayUtc.getTime()) return "future";
  if (ageFromBirthDate(date, todayUtc) < MIN_AGE) return "too_young";
  return null;
}

/** True when the birth date shows the player is under 18. Unknown dates are not under 18. */
export function isUnder18(iso: string | null, today: Date = new Date()): boolean {
  if (!iso) return false;
  const date = parseIsoDate(iso);
  if (!date) return false;
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  return ageFromBirthDate(date, todayUtc) < ADULT_AGE;
}

/** Parses a phone number in E.164 form. Returns null when invalid. */
export function normalizePhone(input: string, defaultCountry?: CountryCode): string | null {
  const parsed = parsePhoneNumberFromString(input, defaultCountry);
  if (!parsed || !parsed.isValid()) return null;
  return parsed.number;
}

export interface CountryOption {
  code: CountryCode;
  name: string;
  dial: string;
}

let cachedCountries: CountryOption[] | null = null;

/** Countries for the phone picker, sorted by English name. */
export function countryOptions(): CountryOption[] {
  if (cachedCountries) return cachedCountries;
  const names =
    typeof Intl !== "undefined" && "DisplayNames" in Intl
      ? new Intl.DisplayNames(["en"], { type: "region" })
      : null;
  const options = getCountries().map((code) => ({
    code,
    name: names?.of(code) ?? code,
    dial: `+${getCountryCallingCode(code)}`,
  }));
  options.sort((a, b) => a.name.localeCompare(b.name));
  cachedCountries = options;
  return options;
}

export const totpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, { error: "invalid_code" });

const RECOVERY_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const RECOVERY_CODE_LENGTH = 12;
export const RECOVERY_CODE_COUNT = 10;
const RECOVERY_PATTERN = /^[0-9A-HJKMNP-TV-Z]{12}$/;

/** Normalizes a typed recovery code: uppercase, without spaces or dashes. */
export function normalizeRecoveryCode(input: string): string | null {
  const clean = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return RECOVERY_PATTERN.test(clean) ? clean : null;
}

/** Formats a 12-character code as XXXX-XXXX-XXXX. */
export function formatRecoveryCode(raw: string): string {
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

/** Generates recovery codes with a caller-provided random byte source. */
export function generateRecoveryCodes(
  randomBytes: (count: number) => Uint8Array,
  count: number = RECOVERY_CODE_COUNT,
): string[] {
  const codes: string[] = [];
  const seen = new Set<string>();
  while (codes.length < count) {
    const bytes = randomBytes(RECOVERY_CODE_LENGTH);
    let code = "";
    for (let i = 0; i < RECOVERY_CODE_LENGTH; i += 1) {
      const byte = bytes[i] ?? 0;
      code += RECOVERY_ALPHABET[byte % RECOVERY_ALPHABET.length] ?? "0";
    }
    if (!seen.has(code)) {
      seen.add(code);
      codes.push(code);
    }
  }
  return codes;
}
