import { describe, expect, it } from "vitest";
import {
  ageFromBirthDate,
  checkBirthDate,
  checkPassword,
  checkUsername,
  countryOptions,
  emailSchema,
  formatRecoveryCode,
  generateRecoveryCodes,
  isUnder18,
  measurePasswordStrength,
  normalizePhone,
  normalizeRecoveryCode,
  parseIsoDate,
  totpCodeSchema,
  usernameSchema,
} from "./validators";

describe("username rules", () => {
  it("accepts 3-20 chars of letters, digits, _ and -", () => {
    expect(checkUsername("abc")).toBeNull();
    expect(checkUsername("Player_01-x")).toBeNull();
    expect(usernameSchema.safeParse("Mara_92").success).toBe(true);
  });

  it("rejects bad format, reserved names and profanity (case-insensitive)", () => {
    expect(checkUsername("ab")).toBe("format");
    expect(checkUsername("has space")).toBe("format");
    expect(checkUsername("a".repeat(21))).toBe("format");
    expect(checkUsername("Admin")).toBe("reserved");
    expect(checkUsername("PLY64")).toBe("reserved");
    expect(checkUsername("support")).toBe("reserved");
    expect(checkUsername("xMierda99")).toBe("profanity");
    expect(usernameSchema.safeParse("mod").success).toBe(false);
  });
});

describe("password rules", () => {
  it("enforces the 10 character minimum", () => {
    expect(checkPassword("short")).toBe("too_short");
    expect(checkPassword("123456789")).toBe("too_short");
    expect(checkPassword("1234567890")).toBeNull();
    expect(checkPassword("x".repeat(129))).toBe("too_long");
  });

  it("scores stronger passwords higher and common ones low", () => {
    const weak = measurePasswordStrength("chess");
    const common = measurePasswordStrength("Chess12345");
    const fair = measurePasswordStrength("Mara-2026!");
    const strong = measurePasswordStrength("Vq7#pL2mXr9!tK4w");
    expect(weak.score).toBeLessThanOrEqual(1);
    expect(common.looksCommon).toBe(true);
    expect(common.score).toBeLessThanOrEqual(1);
    expect(fair.score).toBeGreaterThanOrEqual(2);
    expect(strong.score).toBe(4);
    expect(strong.label).toBe("strong");
  });
});

describe("email schema", () => {
  it("trims and lowercases a valid address", () => {
    expect(emailSchema.parse("  Mara@Example.COM ")).toBe("mara@example.com");
    expect(emailSchema.safeParse("not-an-email").success).toBe(false);
    expect(emailSchema.safeParse("a@b").success).toBe(false);
  });
});

describe("birth date and age", () => {
  const today = new Date(Date.UTC(2026, 11, 20));

  it("parses only real calendar dates", () => {
    expect(parseIsoDate("2024-02-29")).not.toBeNull();
    expect(parseIsoDate("2023-02-29")).toBeNull();
    expect(parseIsoDate("2024-13-01")).toBeNull();
  });

  it("computes age and checks the 13+ rule", () => {
    expect(ageFromBirthDate(new Date(Date.UTC(2013, 11, 21)), today)).toBe(12);
    expect(ageFromBirthDate(new Date(Date.UTC(2013, 11, 20)), today)).toBe(13);
    expect(checkBirthDate("2013-12-21", today)).toBe("too_young");
    expect(checkBirthDate("2013-12-20", today)).toBeNull();
    expect(checkBirthDate("2027-01-01", today)).toBe("future");
    expect(checkBirthDate("2000-02-31", today)).toBe("format");
  });

  it("detects under-18 players and treats unknown dates as not under 18", () => {
    expect(isUnder18("2010-01-01", today)).toBe(true);
    expect(isUnder18("2008-12-20", today)).toBe(false);
    expect(isUnder18("2008-12-21", today)).toBe(true);
    expect(isUnder18(null, today)).toBe(false);
  });
});

describe("phone and second factor formats", () => {
  it("normalizes valid phone numbers to E.164", () => {
    expect(normalizePhone("11 5555 1234", "AR")).toBe("+541155551234");
    expect(normalizePhone("+1 415 555 2671")).toBe("+14155552671");
    expect(normalizePhone("123")).toBeNull();
  });

  it("lists countries with dial codes", () => {
    const options = countryOptions();
    const us = options.find((option) => option.code === "US");
    expect(us?.dial).toBe("+1");
    expect(options.find((option) => option.code === "AR")?.dial).toBe("+54");
  });

  it("validates TOTP codes and recovery codes", () => {
    expect(totpCodeSchema.safeParse("123456").success).toBe(true);
    expect(totpCodeSchema.safeParse("12345").success).toBe(false);
    expect(totpCodeSchema.safeParse("12345a").success).toBe(false);
    expect(normalizeRecoveryCode("abcd-efgh-jkmn")).toBe("ABCDEFGHJKMN");
    expect(normalizeRecoveryCode("ABCD-0000-0000")).toBe("ABCD00000000");
    expect(normalizeRecoveryCode("ABCD-IJKL-MNOP")).toBeNull();
  });

  it("generates unique formatted recovery codes", () => {
    let counter = 0;
    const codes = generateRecoveryCodes((count) => {
      const bytes = new Uint8Array(count);
      for (let i = 0; i < count; i += 1) {
        counter = (counter * 31 + i + 7) % 256;
        bytes[i] = counter;
      }
      return bytes;
    });
    expect(codes).toHaveLength(10);
    expect(new Set(codes).size).toBe(10);
    for (const code of codes) {
      expect(normalizeRecoveryCode(code)).toBe(code);
      expect(formatRecoveryCode(code)).toMatch(/^[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/);
    }
  });
});
