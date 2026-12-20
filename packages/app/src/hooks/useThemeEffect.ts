import { useEffect } from "react";
import { resolveTheme } from "../lib/theme";
import { useThemeStore } from "../stores/themeStore";

/** Applies the chosen theme to <html data-theme> and follows the OS theme in system mode. */
export function useThemeEffect(): void {
  const mode = useThemeStore((state) => state.mode);

  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: light)");
    const apply = () => {
      document.documentElement.dataset.theme = resolveTheme(mode, query.matches);
    };
    apply();
    if (mode !== "system") return;
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [mode]);
}
