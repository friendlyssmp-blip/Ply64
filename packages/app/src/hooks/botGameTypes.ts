import type { Bot, Color, GameStatus, MoveInfo, Square } from "@ply64/core";
import type { EngineStatus } from "../engine/EngineClient";
import { useBoardStore } from "../stores/boardStore";
import type { EndReason, GameOutcome } from "./useLocalGame";

export type BotTimeOdds = "none" | "human" | "bot";

export interface BotGameOptions {
  bot: Bot;
  timeControlId: string;
  humanColor: Color;
  timeOdds: BotTimeOdds;
  allowTakebacks: boolean;
  hints: boolean;
  chat: boolean;
}

export interface BotGameSnapshot {
  fen: string;
  turn: Color;
  status: GameStatus;
  moves: MoveInfo[];
  lastMove: MoveInfo | null;
  checkSquare: Square | null;
  outcome: GameOutcome | null;
}

export interface BotGameApi {
  snapshot: BotGameSnapshot;
  untimed: boolean;
  humanColor: Color;
  botColor: Color;
  thinking: boolean;
  engineStatus: EngineStatus;
  engineError: string | null;
  hint: { from: Square; to: Square } | null;
  chatLine: string | null;
  practice: { rating: number; games: number };
  practiceDelta: number | null;
  canTakeback: boolean;
  hintsEnabled: boolean;
  play: (from: Square, to: Square, promotion?: string) => MoveInfo | null;
  undo: () => void;
  resign: () => void;
  offerDraw: () => boolean;
  legalMovesFor: (from: Square) => MoveInfo[];
  getClockMs: (color: Color) => number;
  requestHint: () => void;
}

export interface ClockRuntime {
  w: number;
  b: number;
  active: Color | null;
  running: boolean;
  last: number;
}

const PIECE_VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export function opposite(color: Color): Color {
  return color === "w" ? "b" : "w";
}

export function soundVolume(): number {
  const state = useBoardStore.getState();
  return state.soundEnabled ? state.soundVolume : 0;
}

export function drawReason(status: GameStatus): EndReason | null {
  switch (status) {
    case "stalemate":
      return "stalemate";
    case "threefold":
      return "threefold";
    case "fifty-move":
      return "fifty-move";
    case "insufficient":
      return "insufficient";
    default:
      return null;
  }
}

export function toUci(move: MoveInfo): string {
  return `${move.from}${move.to}${move.promotion ?? ""}`;
}

export function sleep(ms: number): Promise<void> {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function pickLine(lines: readonly string[]): string {
  if (lines.length === 0) return "";
  return lines[Math.floor(Math.random() * lines.length)] ?? lines[0]!;
}

export function materialFor(
  board: ReadonlyArray<ReadonlyArray<{ type: string; color: Color } | null>>,
  color: Color,
): number {
  let total = 0;
  for (const row of board) {
    for (const piece of row) {
      if (piece && piece.color === color) total += PIECE_VALUES[piece.type] ?? 0;
    }
  }
  return total;
}

export function clockMs(clocks: ClockRuntime, untimed: boolean, color: Color): number {
  if (untimed) return 0;
  if (clocks.running && clocks.active === color) {
    return Math.max(0, clocks[color] - (performance.now() - clocks.last));
  }
  return clocks[color];
}
