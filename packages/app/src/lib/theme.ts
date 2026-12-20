export type ThemeMode = "dark" | "light" | "system";
export type ResolvedTheme = "dark" | "light";

export const THEME_STORAGE_KEY = "ply64.theme";
export const DEFAULT_THEME_MODE: ThemeMode = "dark";

export function parseThemeMode(value: unknown): ThemeMode {
  if (value === "dark" || value === "light" || value === "system") return value;
  return DEFAULT_THEME_MODE;
}

export function resolveTheme(mode: ThemeMode, prefersLight: boolean): ResolvedTheme {
  if (mode === "system") return prefersLight ? "light" : "dark";
  return mode;
}

export function readStoredThemeMode(): ThemeMode {
  try {
    return parseThemeMode(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return DEFAULT_THEME_MODE;
  }
}

export function writeStoredThemeMode(mode: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Storage can be unavailable (private mode). The theme still works for this session.
  }
}
