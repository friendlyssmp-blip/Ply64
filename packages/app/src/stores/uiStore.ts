import { create } from "zustand";
import { readJson, writeJson } from "../lib/localStore";

const SIDEBAR_KEY = "ply64.sidebar";

interface StoredSidebarState {
  collapsed?: boolean;
}

interface UiState {
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
}

const stored = readJson<StoredSidebarState>(SIDEBAR_KEY, {});

export const useUiStore = create<UiState>((set, get) => ({
  sidebarCollapsed: stored.collapsed === true,
  setSidebarCollapsed: (sidebarCollapsed) => {
    writeJson(SIDEBAR_KEY, { collapsed: sidebarCollapsed });
    set({ sidebarCollapsed });
  },
  toggleSidebar: () => {
    get().setSidebarCollapsed(!get().sidebarCollapsed);
  },
}));
