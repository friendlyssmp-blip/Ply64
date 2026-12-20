import { create } from "zustand";
import {
  BOARD_SETTINGS_KEY,
  DEFAULT_BOARD_SETTINGS,
  parseBoardSettings,
  type BoardSettings,
} from "../lib/boardSettings";
import { readJson, writeJson } from "../lib/localStore";

interface BoardStore extends BoardSettings {
  setSetting: <K extends keyof BoardSettings>(key: K, value: BoardSettings[K]) => void;
  resetSettings: () => void;
}

function readInitial(): BoardSettings {
  return parseBoardSettings(readJson<unknown>(BOARD_SETTINGS_KEY, null));
}

function persist(settings: BoardSettings): void {
  writeJson(BOARD_SETTINGS_KEY, settings);
}

function currentSettings(state: BoardStore): BoardSettings {
  return {
    themeId: state.themeId,
    pieceSetId: state.pieceSetId,
    showCoordinates: state.showCoordinates,
    moveInput: state.moveInput,
    autoQueen: state.autoQueen,
    confirmResign: state.confirmResign,
    highlightLastMove: state.highlightLastMove,
    animationSpeed: state.animationSpeed,
    effectsQuality: state.effectsQuality,
    soundEnabled: state.soundEnabled,
    soundVolume: state.soundVolume,
  };
}

export const useBoardStore = create<BoardStore>((set, get) => ({
  ...readInitial(),
  setSetting: (key, value) => {
    set({ [key]: value } as Pick<BoardSettings, typeof key>);
    persist(currentSettings(get()));
  },
  resetSettings: () => {
    set({ ...DEFAULT_BOARD_SETTINGS });
    persist(DEFAULT_BOARD_SETTINGS);
  },
}));
