import { create } from "zustand";
import {
  readStoredThemeMode,
  writeStoredThemeMode,
  type ThemeMode,
} from "../lib/theme";

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  mode: readStoredThemeMode(),
  setMode: (mode) => {
    writeStoredThemeMode(mode);
    set({ mode });
  },
}));
