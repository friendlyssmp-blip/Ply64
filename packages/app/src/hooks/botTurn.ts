import {
  bookWillingness,
  getStatus,
  selectBotMove,
  splitUciMove,
  thinkingDelayMs,
  type Bot,
  type Chess,
  type MoveInfo,
  type Square,
} from "@ply64/core";
import { findBookMove, loadOpeningBook } from "../engine/book";
import type { EngineClient, EngineStatus } from "../engine/EngineClient";
import { sleep } from "./botGameTypes";

export interface BotTurnContext {
  /** Returns false when the move was cancelled (takeback, new game, unmount). */
  isActive: () => boolean;
  bot: Bot;
  /** The position to search, as FEN. */
  fen: string;
  /** The live chess instance (read only here). */
  game: Chess;
  /** UCI history before the bot's move. */
  history: readonly string[];
  legal: readonly MoveInfo[];
  legalUci: readonly string[];
  untimed: boolean;
  clockMsForBot: () => number;
  engine: EngineClient;
  onEngineStatus: (status: EngineStatus, error?: string | null) => void;
  setThinking: (value: boolean) => void;
  applyMove: (from: Square, to: Square, promotion?: string) => void;
}

/**
 * Plays one bot move: opening book first, then the engine, then a
 * human-like delay. Does nothing when the move is cancelled.
 */
export async function runBotTurn(ctx: BotTurnContext): Promise<void> {
  await sleep(0);
  if (!ctx.isActive()) return;
  const { bot, game } = ctx;
  const started = performance.now();
  ctx.setThinking(true);

  let chosen: string | null = null;
  let fromBook = false;
  try {
    const book = await loadOpeningBook();
    if (!ctx.isActive()) return;
    if (Math.random() < bookWillingness(bot.style, bot.bookUse)) {
      const move = findBookMove(book, ctx.history, bot.style, Math.random);
      if (move && ctx.legalUci.includes(move)) {
        chosen = move;
        fromBook = true;
      }
    }
  } catch {
    // The opening book is optional; the engine still plays.
  }
  if (!ctx.isActive()) return;

  if (!chosen) {
    const cfg = bot.engine;
    ctx.onEngineStatus("loading");
    const remaining = ctx.clockMsForBot();
    let movetimeMs = cfg.movetimeMs;
    if (movetimeMs !== undefined && !ctx.untimed) {
      movetimeMs = Math.max(50, Math.min(movetimeMs, Math.floor(remaining - 100)));
    }
    try {
      const result = await ctx.engine.search({
        fen: ctx.fen,
        skill: cfg.skill,
        limitStrength: cfg.limitStrength,
        elo: cfg.elo,
        multiPv: cfg.multiPv,
        depth: cfg.depth,
        movetimeMs,
      });
      if (!ctx.isActive()) return;
      ctx.onEngineStatus("ready", null);
      chosen = selectBotMove(cfg, result.candidates, ctx.legalUci, Math.random);
    } catch (error) {
      if (!ctx.isActive()) return;
      ctx.onEngineStatus(
        "failed",
        error instanceof Error ? error.message : "The chess engine is not available.",
      );
      chosen = ctx.legalUci[Math.floor(Math.random() * ctx.legalUci.length)] ?? null;
    }
  }
  if (!ctx.isActive()) return;
  if (!chosen) {
    ctx.setThinking(false);
    return;
  }

  const status = getStatus(game);
  let delay = thinkingDelayMs(
    bot.engine,
    {
      ply: ctx.history.length,
      legalMoveCount: ctx.legalUci.length,
      inCheck: status === "check",
      hasCapture: ctx.legal.some((move) => move.isCapture),
      fromBook,
    },
    Math.random,
  );
  if (!ctx.untimed) {
    const remaining = ctx.clockMsForBot();
    delay = Math.min(delay, Math.max(0, remaining - 120));
  }
  const wait = delay - (performance.now() - started);
  if (wait > 0) await sleep(wait);
  if (!ctx.isActive()) return;
  ctx.setThinking(false);
  const parsed = splitUciMove(chosen);
  if (!parsed) return;
  ctx.applyMove(parsed.from as Square, parsed.to as Square, parsed.promotion);
}
