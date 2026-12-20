export const BOARD_THEME_IDS = ["classic", "wood", "blue", "gray", "rose", "contrast"] as const;
export type BoardThemeId = (typeof BOARD_THEME_IDS)[number];

export const PIECE_SET_IDS = ["classic", "bold", "flat"] as const;
export type PieceSetId = (typeof PIECE_SET_IDS)[number];

export const EFFECTS_QUALITIES = ["high", "medium", "low"] as const;
export type EffectsQuality = (typeof EFFECTS_QUALITIES)[number];

export const ANIMATION_SPEEDS = ["off", "fast", "normal", "slow"] as const;
export type AnimationSpeed = (typeof ANIMATION_SPEEDS)[number];

export const MOVE_INPUT_MODES = ["both", "drag", "click"] as const;
export type MoveInputMode = (typeof MOVE_INPUT_MODES)[number];

export type Orientation = "white" | "black";
