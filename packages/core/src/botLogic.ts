import type { BotEngineConfig, BotStyle } from "./bots";
import type { UciScore } from "./uci";

export type Rng = () => number;

export interface CandidateLine {
  /** First move of the principal variation, in UCI notation. */
  uci: string;
  score: UciScore | null;
  /** 1 is the engine's favourite line. */
  multipv: number;
}

export interface MoveContext {
  /** Number of half moves already played in the game. */
  ply: number;
  legalMoveCount: number;
  inCheck: boolean;
  hasCapture: boolean;
  /** True when the move comes from the opening book instead of the engine. */
  fromBook: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function pickRandom<T>(items: readonly T[], rng: Rng): T | null {
  if (items.length === 0) return null;
  const index = Math.min(items.length - 1, Math.floor(rng() * items.length));
  return items[index] ?? null;
}

/**
 * Chooses the move the bot plays from the engine's MultiPV candidates.
 * Level 1 bots sometimes pick any legal move; every level can pick a
 * runner-up line to make believable mistakes.
 */
export function selectBotMove(
  config: BotEngineConfig,
  candidates: readonly CandidateLine[],
  legalUci: readonly string[],
  rng: Rng,
): string | null {
  const legal = new Set(legalUci);
  const ranked = [...candidates]
    .filter((line) => legal.has(line.uci))
    .sort((a, b) => a.multipv - b.multipv);

  if (config.randomMoveProb > 0 && rng() < config.randomMoveProb) {
    const random = pickRandom(legalUci, rng);
    if (random) return random;
  }

  if (ranked.length === 0) return pickRandom(legalUci, rng);

  const best = ranked[0]!;
  const alternatives = ranked.slice(1);
  if (alternatives.length > 0 && rng() < config.mistakeProb) {
    // Prefer the second line; the third line is picked less often.
    const roll = rng();
    const index = alternatives.length > 1 && roll > 0.65 ? 1 : 0;
    return (alternatives[index] ?? alternatives[0]!).uci;
  }
  return best.uci;
}

/**
 * Human-like extra delay before the bot plays. Short in the opening and
 * in simple positions, longer in complex or sharp positions.
 */
export function thinkingDelayMs(config: BotEngineConfig, context: MoveContext, rng: Rng): number {
  const base = config.thinkMinMs + rng() * Math.max(0, config.thinkMaxMs - config.thinkMinMs);
  let factor = 1;
  if (context.fromBook) {
    factor = 0.45;
  } else {
    const moveComplexity = clamp((context.legalMoveCount - 12) / 28, 0, 1);
    factor += moveComplexity * 0.35;
    if (context.inCheck) factor += 0.15;
    if (context.hasCapture) factor += 0.1;
    if (context.ply < 8) factor -= 0.4;
    else if (context.ply < 24) factor += 0.1;
  }
  factor = clamp(factor, 0.35, 1.8);
  return Math.round(base * factor);
}

/** How willing the bot is to follow the opening book, by style. */
export function bookWillingness(style: BotStyle, bookUse: number): number {
  switch (style) {
    case "aggressive":
      return bookUse * 0.95;
    case "tactical":
      return bookUse * 0.9;
    case "positional":
      return bookUse;
    case "solid":
      return bookUse;
    case "balanced":
      return bookUse * 0.95;
  }
}
