import { describe, expect, it } from "vitest";
import { parseThemeMode, resolveTheme } from "./theme";

describe("parseThemeMode", () => {
  it("accepts the three theme modes", () => {
    expect(parseThemeMode("dark")).toBe("dark");
    expect(parseThemeMode("light")).toBe("light");
    expect(parseThemeMode("system")).toBe("system");
  });

  it("falls back to dark for missing or unknown values", () => {
    expect(parseThemeMode(null)).toBe("dark");
    expect(parseThemeMode("")).toBe("dark");
    expect(parseThemeMode("blue")).toBe("dark");
  });
});

describe("resolveTheme", () => {
  it("returns the chosen theme for fixed modes", () => {
    expect(resolveTheme("dark", true)).toBe("dark");
    expect(resolveTheme("light", false)).toBe("light");
  });

  it("follows the system preference in system mode", () => {
    expect(resolveTheme("system", true)).toBe("light");
    expect(resolveTheme("system", false)).toBe("dark");
  });
});
