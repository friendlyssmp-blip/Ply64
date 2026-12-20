import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Chess,
  clockAfterMove,
  findKing,
  getStatus,
  isGameOver,
  legalMoves,
  playMove,
  splitUciMove,
  undoMove,
  type Color,
  type MoveInfo,
  type Square,
} from "@ply64/core";
import { playSound, type SoundKind } from "../board/sounds";
import { getClockConfig } from "../data/timeControls";
import { EngineClient, type EngineStatus } from "../engine/EngineClient";
import {
  applyPracticeResult,
  loadPracticeRating,
  savePracticeRating,
  type PracticeRating,
} from "../lib/practiceRating";
import {
  clockMs,
  drawReason,
  materialFor,
  opposite,
  pickLine,
  soundVolume,
  toUci,
  type BotGameApi,
  type BotGameOptions,
  type BotGameSnapshot,
  type ClockRuntime,
} from "./botGameTypes";
import { runBotTurn } from "./botTurn";
import type { EndReason } from "./useLocalGame";

export type { BotGameApi, BotGameOptions, BotGameSnapshot, BotTimeOdds } from "./botGameTypes";

/**
 * Game against a Ply64 bot. Rules and clocks behave like the local game;
 * the bot answers from the opening book or from Stockfish in a worker.
 */
export function useBotGame(options: BotGameOptions): BotGameApi {
  const { bot, humanColor, timeOdds, allowTakebacks, hints, chat } = options;
  const botColor: Color = opposite(humanColor);
  const config = useMemo(() => getClockConfig(options.timeControlId), [options.timeControlId]);
  const humanMult = timeOdds === "human" ? 2 : 1;
  const botMult = timeOdds === "bot" ? 2 : 1;

  const gameRef = useRef<Chess | null>(null);
  if (gameRef.current === null) gameRef.current = new Chess();
  const movesRef = useRef<MoveInfo[]>([]);
  const outcomeRefGame = useRef<{ winner: Color | null; reason: EndReason } | null>(null);
  const clocksRef = useRef<ClockRuntime>({
    w: config.baseMs * (humanColor === "w" ? humanMult : botMult),
    b: config.baseMs * (humanColor === "b" ? humanMult : botMult),
    active: null,
    running: false,
    last: 0,
  });
  const engineRef = useRef<EngineClient | null>(null);
  if (engineRef.current === null) engineRef.current = new EngineClient();
  const botTokenRef = useRef(0);

  const initialPractice = useMemo(() => loadPracticeRating(), []);
  const practiceRef = useRef<PracticeRating>(initialPractice);

  const [snapshot, setSnapshot] = useState<BotGameSnapshot>(() => ({
    fen: new Chess().fen(),
    turn: "w",
    status: "playing",
    moves: [],
    lastMove: null,
    checkSquare: null,
    outcome: null,
  }));
  const [thinking, setThinking] = useState(false);
  const [engineStatus, setEngineStatus] = useState<EngineStatus>("idle");
  const [engineError, setEngineError] = useState<string | null>(null);
  const [hint, setHint] = useState<{ from: Square; to: Square } | null>(null);
  const [chatLine, setChatLine] = useState<string | null>(() =>
    chat ? (bot.chat.greeting[0] ?? null) : null,
  );
  const [practice, setPractice] = useState<PracticeRating>(initialPractice);
  const [practiceDelta, setPracticeDelta] = useState<number | null>(null);

  const buildSnapshot = useCallback((): BotGameSnapshot => {
    const game = gameRef.current as Chess;
    const status = getStatus(game);
    const turn = game.turn();
    const checkSquare =
      status === "check" || status === "checkmate" ? findKing(game, turn) : null;
    const moves = movesRef.current;
    return {
      fen: game.fen(),
      turn,
      status,
      moves,
      lastMove: moves.length > 0 ? (moves[moves.length - 1] ?? null) : null,
      checkSquare,
      outcome: outcomeRefGame.current,
    };
  }, []);

  const conclude = useCallback(
    (winner: Color | null, reason: EndReason, sound: SoundKind) => {
      if (outcomeRefGame.current) return;
      outcomeRefGame.current = { winner, reason };
      const clocks = clocksRef.current;
      clocks.running = false;
      clocks.active = null;
      if (chat) {
        const category = winner === null ? "draw" : winner === humanColor ? "lose" : "win";
        setChatLine(pickLine(bot.chat[category]));
      }
      const score: 0 | 0.5 | 1 = winner === null ? 0.5 : winner === humanColor ? 1 : 0;
      const current = practiceRef.current;
      const { next, delta } = applyPracticeResult(current, bot.rating, score);
      practiceRef.current = next;
      savePracticeRating(next);
      setPractice(next);
      setPracticeDelta(delta);
      playSound(sound, soundVolume());
    },
    [bot, chat, humanColor],
  );

  const applyMove = useCallback(
    (from: Square, to: Square, promotion?: string): MoveInfo | null => {
      const game = gameRef.current as Chess;
      if (outcomeRefGame.current || isGameOver(getStatus(game))) return null;
      const mover = game.turn();
      const move = playMove(game, from, to, promotion);
      if (!move) return null;
      movesRef.current = [...movesRef.current, move];

      const clocks = clocksRef.current;
      if (!config.untimed) {
        const now = performance.now();
        if (clocks.active === null) {
          clocks.active = game.turn();
          clocks.last = now;
          clocks.running = true;
        } else if (clocks.active === mover) {
          const remaining = Math.max(0, clocks[mover] - (now - clocks.last));
          const mult = mover === humanColor ? humanMult : botMult;
          clocks[mover] = clockAfterMove(remaining, config.incrementMs * mult);
          clocks.active = game.turn();
          clocks.last = now;
        }
      }

      const status = getStatus(game);
      const turn = game.turn();
      const kind: SoundKind = isGameOver(status)
        ? "gameEnd"
        : status === "check"
          ? "check"
          : move.isCastle
            ? "castle"
            : move.isCapture
              ? "capture"
              : "move";

      if (status === "checkmate") {
        conclude(opposite(turn), "checkmate", "gameEnd");
      } else if (isGameOver(status)) {
        conclude(null, drawReason(status) ?? "agreed-draw", "gameEnd");
      } else {
        playSound(kind, soundVolume());
      }

      setHint(null);
      setSnapshot(buildSnapshot());
      return move;
    },
    [buildSnapshot, botMult, conclude, config.incrementMs, config.untimed, humanColor, humanMult],
  );

  // Authoritative clock ticks. The display reads getClockMs on its own timer.
  useEffect(() => {
    if (config.untimed) return;
    const id = window.setInterval(() => {
      const clocks = clocksRef.current;
      if (!clocks.running || clocks.active === null || outcomeRefGame.current) return;
      const now = performance.now();
      const elapsed = now - clocks.last;
      clocks.last = now;
      const remaining = Math.max(0, clocks[clocks.active] - elapsed);
      clocks[clocks.active] = remaining;
      if (remaining <= 0) {
        const loser = clocks.active;
        conclude(opposite(loser), "timeout", "gameEnd");
        setSnapshot(buildSnapshot());
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [buildSnapshot, conclude, config.untimed]);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
    };
  }, []);

  const reportEngine = useCallback((status: EngineStatus, error?: string | null) => {
    if (status === "loading") setEngineStatus((prev) => (prev === "failed" ? prev : "loading"));
    else setEngineStatus(status);
    if (error !== undefined) setEngineError(error);
  }, []);

  const play = useCallback(
    (from: Square, to: Square, promotion?: string): MoveInfo | null => {
      const game = gameRef.current as Chess;
      if (outcomeRefGame.current || game.turn() !== humanColor) return null;
      return applyMove(from, to, promotion);
    },
    [applyMove, humanColor],
  );

  const undo = useCallback(() => {
    if (!allowTakebacks || outcomeRefGame.current) return;
    const game = gameRef.current as Chess;
    const moves = movesRef.current;
    if (moves.length < 2) return;
    botTokenRef.current += 1;
    engineRef.current?.cancel();
    setThinking(false);
    const last = moves[moves.length - 1];
    const count = last && last.color === botColor ? 2 : 1;
    let removed = 0;
    for (let i = 0; i < count; i += 1) {
      if (!undoMove(game)) break;
      removed += 1;
    }
    if (removed === 0) return;
    movesRef.current = moves.slice(0, moves.length - removed);
    const clocks = clocksRef.current;
    clocks.running = false;
    clocks.active = null;
    setHint(null);
    setSnapshot(buildSnapshot());
  }, [allowTakebacks, botColor, buildSnapshot]);

  const resign = useCallback(() => {
    if (outcomeRefGame.current) return;
    conclude(botColor, "resign", "gameEnd");
    setSnapshot(buildSnapshot());
  }, [botColor, buildSnapshot, conclude]);

  const offerDraw = useCallback((): boolean => {
    const game = gameRef.current as Chess;
    if (outcomeRefGame.current) return false;
    if (materialFor(game.board(), botColor) <= materialFor(game.board(), humanColor) - 2) {
      conclude(null, "agreed-draw", "gameEnd");
      setSnapshot(buildSnapshot());
      return true;
    }
    return false;
  }, [botColor, buildSnapshot, conclude, humanColor]);

  const legalMovesFor = useCallback((from: Square): MoveInfo[] => {
    const game = gameRef.current as Chess;
    return legalMoves(game, from);
  }, []);

  const getClockMs = useCallback(
    (color: Color): number => clockMs(clocksRef.current, config.untimed, color),
    [config.untimed],
  );

  const requestHint = useCallback(() => {
    if (!hints || outcomeRefGame.current) return;
    const game = gameRef.current as Chess;
    if (game.turn() !== humanColor) return;
    const engine = engineRef.current as EngineClient;
    const fen = game.fen();
    engine
      .search({ fen, skill: 20, limitStrength: false, multiPv: 1, movetimeMs: 350 })
      .then((result) => {
        if (outcomeRefGame.current) return;
        if ((gameRef.current as Chess).fen() !== fen) return;
        reportEngine("ready", null);
        const best = result.best ?? result.candidates[0]?.uci ?? null;
        const parsed = best ? splitUciMove(best) : null;
        if (parsed) setHint({ from: parsed.from as Square, to: parsed.to as Square });
      })
      .catch(() => {
        reportEngine("failed", "The chess engine is not available.");
      });
  }, [hints, humanColor, reportEngine]);

  // The bot plays whenever it is its turn. Cleanup cancels the pending move.
  useEffect(() => {
    if (snapshot.turn !== botColor || snapshot.outcome) return;
    botTokenRef.current += 1;
    const token = botTokenRef.current;
    const game = gameRef.current as Chess;
    const legal = legalMoves(game);
    const engine = engineRef.current as EngineClient;
    void runBotTurn({
      isActive: () => token === botTokenRef.current && outcomeRefGame.current === null,
      bot,
      fen: snapshot.fen,
      game,
      history: movesRef.current.map(toUci),
      legal,
      legalUci: legal.map(toUci),
      untimed: config.untimed,
      clockMsForBot: () => clockMs(clocksRef.current, config.untimed, botColor),
      engine,
      onEngineStatus: reportEngine,
      setThinking,
      applyMove: (from, to, promotion) => {
        applyMove(from, to, promotion);
      },
    });
    return () => {
      botTokenRef.current += 1;
      engineRef.current?.cancel();
      setThinking(false);
    };
  }, [applyMove, bot, botColor, config.untimed, reportEngine, snapshot.fen, snapshot.outcome, snapshot.turn]);

  const api = useMemo<BotGameApi>(
    () => ({
      snapshot,
      untimed: config.untimed,
      humanColor,
      botColor,
      thinking,
      engineStatus,
      engineError,
      hint,
      chatLine,
      practice,
      practiceDelta,
      canTakeback: allowTakebacks,
      hintsEnabled: hints,
      play,
      undo,
      resign,
      offerDraw,
      legalMovesFor,
      getClockMs,
      requestHint,
    }),
    [
      snapshot,
      config.untimed,
      humanColor,
      botColor,
      thinking,
      engineStatus,
      engineError,
      hint,
      chatLine,
      practice,
      practiceDelta,
      allowTakebacks,
      hints,
      play,
      undo,
      resign,
      offerDraw,
      legalMovesFor,
      getClockMs,
      requestHint,
    ],
  );

  return api;
}
