import {
  ANIMATION_SPEEDS,
  BOARD_THEME_IDS,
  EFFECTS_QUALITIES,
  MOVE_INPUT_MODES,
  PIECE_SET_IDS,
  type AnimationSpeed,
  type BoardThemeId,
  type EffectsQuality,
  type MoveInputMode,
  type PieceSetId,
} from "../board/options";

export const BOARD_SETTINGS_KEY = "ply64.board";

export interface BoardSettings {
  themeId: BoardThemeId;
  pieceSetId: PieceSetId;
  showCoordinates: boolean;
  moveInput: MoveInputMode;
  autoQueen: boolean;
  confirmResign: boolean;
  highlightLastMove: boolean;
  animationSpeed: AnimationSpeed;
  effectsQuality: EffectsQuality;
  soundEnabled: boolean;
  soundVolume: number;
}

export const DEFAULT_BOARD_SETTINGS: BoardSettings = {
  themeId: "classic",
  pieceSetId: "classic",
  showCoordinates: true,
  moveInput: "both",
  autoQueen: false,
  confirmResign: true,
  highlightLastMove: true,
  animationSpeed: "normal",
  effectsQuality: "high",
  soundEnabled: true,
  soundVolume: 0.6,
};

function pickFrom<T extends string>(allowed: readonly T[], value: unknown, fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function pickBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

/** Validates a stored value and fills missing or invalid fields with defaults. */
export function parseBoardSettings(raw: unknown): BoardSettings {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const volume = source.soundVolume;
  return {
    themeId: pickFrom(BOARD_THEME_IDS, source.themeId, DEFAULT_BOARD_SETTINGS.themeId),
    pieceSetId: pickFrom(PIECE_SET_IDS, source.pieceSetId, DEFAULT_BOARD_SETTINGS.pieceSetId),
    showCoordinates: pickBoolean(source.showCoordinates, DEFAULT_BOARD_SETTINGS.showCoordinates),
    moveInput: pickFrom(MOVE_INPUT_MODES, source.moveInput, DEFAULT_BOARD_SETTINGS.moveInput),
    autoQueen: pickBoolean(source.autoQueen, DEFAULT_BOARD_SETTINGS.autoQueen),
    confirmResign: pickBoolean(source.confirmResign, DEFAULT_BOARD_SETTINGS.confirmResign),
    highlightLastMove: pickBoolean(
      source.highlightLastMove,
      DEFAULT_BOARD_SETTINGS.highlightLastMove,
    ),
    animationSpeed: pickFrom(
      ANIMATION_SPEEDS,
      source.animationSpeed,
      DEFAULT_BOARD_SETTINGS.animationSpeed,
    ),
    effectsQuality: pickFrom(
      EFFECTS_QUALITIES,
      source.effectsQuality,
      DEFAULT_BOARD_SETTINGS.effectsQuality,
    ),
    soundEnabled: pickBoolean(source.soundEnabled, DEFAULT_BOARD_SETTINGS.soundEnabled),
    soundVolume:
      typeof volume === "number" && Number.isFinite(volume)
        ? Math.max(0, Math.min(1, volume))
        : DEFAULT_BOARD_SETTINGS.soundVolume,
  };
}
