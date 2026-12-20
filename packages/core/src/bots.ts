/**
 * Bot types and level metadata. The 20 bots live in botRoster.ts.
 * Engine options use the UCI option names of Stockfish (Skill Level,
 * UCI_LimitStrength, UCI_Elo, MultiPV) plus Ply64's own human-like
 * timing and mistake settings.
 */

export type BotLevel = 1 | 2 | 3 | 4 | 5;

export type BotStyle = "balanced" | "aggressive" | "positional" | "solid" | "tactical";

export type BotAvatarId =
  | "pip"
  | "milo"
  | "nibs"
  | "bean"
  | "rosa"
  | "tavi"
  | "juno"
  | "bramble"
  | "kira"
  | "orin"
  | "sable"
  | "wren"
  | "dax"
  | "mireille"
  | "corvus"
  | "vesper"
  | "aurelia"
  | "kasimir"
  | "zephyr"
  | "halcyon";

export interface BotEngineConfig {
  /** Stockfish "Skill Level" (0-20). */
  skill: number;
  /** Stockfish "UCI_LimitStrength". */
  limitStrength: boolean;
  /** Stockfish "UCI_Elo" (1320-3190), used when limitStrength is true. */
  elo?: number;
  /** `go depth N` when the bot searches by depth. */
  depth?: number;
  /** `go movetime N` when the bot searches by time (milliseconds). */
  movetimeMs?: number;
  /** Number of MultiPV candidate lines used for mistakes. */
  multiPv: number;
  /** Probability to pick a runner-up line instead of the best line. */
  mistakeProb: number;
  /** Probability to pick any legal move (beginner levels only). */
  randomMoveProb: number;
  /** Extra human-like delay range in milliseconds. */
  thinkMinMs: number;
  thinkMaxMs: number;
}

export interface BotChatLines {
  greeting: string[];
  win: string[];
  lose: string[];
  draw: string[];
}

export interface Bot {
  id: string;
  name: string;
  level: BotLevel;
  /** Approximate playing strength shown in the UI. */
  rating: number;
  style: BotStyle;
  tagline: string;
  avatar: BotAvatarId;
  /** Willingness to follow the opening book (0-1). */
  bookUse: number;
  engine: BotEngineConfig;
  chat: BotChatLines;
}

export interface BotLevelInfo {
  level: BotLevel;
  name: string;
  /** Approximate rating range for the level. */
  ratingMin: number;
  ratingMax: number;
  description: string;
}

export const BOT_LEVELS: readonly BotLevelInfo[] = [
  {
    level: 1,
    name: "Beginner",
    ratingMin: 250,
    ratingMax: 600,
    description: "Makes a lot of mistakes and misses simple tactics. Good for your first games.",
  },
  {
    level: 2,
    name: "Casual",
    ratingMin: 700,
    ratingMax: 1100,
    description: "Knows the basics and punishes obvious blunders, but still gives chances.",
  },
  {
    level: 3,
    name: "Intermediate",
    ratingMin: 1200,
    ratingMax: 1600,
    description: "Solid play with short think times. You need a plan to beat these bots.",
  },
  {
    level: 4,
    name: "Advanced",
    ratingMin: 1700,
    ratingMax: 2200,
    description: "Strong tactics and few mistakes. One slip can decide the game.",
  },
  {
    level: 5,
    name: "Expert",
    ratingMin: 2300,
    ratingMax: 3200,
    description: "Full engine strength with a per-move time cap. A real challenge.",
  },
];

export function findBotLevel(level: BotLevel): BotLevelInfo {
  return BOT_LEVELS.find((info) => info.level === level) ?? BOT_LEVELS[0]!;
}

export { BOTS, findBot } from "./botRoster";
