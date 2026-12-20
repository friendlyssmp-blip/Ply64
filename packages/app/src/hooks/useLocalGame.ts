import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Chess,
  clockAfterMove,
  findKing,
  getStatus,
  isGameOver,
  legalMoves,
  playMove,
  undoMove,
  type Color,
  type GameStatus,
  type MoveInfo,
  type Square,
} from "@ply64/core";
import { playSound, type SoundKind } from "../board/sounds";
import { getClockConfig } from "../data/timeControls";
import { useBoardStore } from "../stores/boardStore";

export type EndReason =
  | "checkmate"
  | "stalemate"
  | "threefold"
  | "fifty-move"
  | "insufficient"
  | "resign"
  | "timeout"
  | "agreed-draw";

export interface GameOutcome {
  winner: Color | null;
  reason: EndReason;
}

export interface LocalGameSnapshot {
  fen: string;
  turn: Color;
  status: GameStatus;
  moves: MoveInfo[];
  lastMove: MoveInfo | null;
  checkSquare: Square | null;
  outcome: GameOutcome | null;
}

export interface LocalGameApi {
  snapshot: LocalGameSnapshot;
  untimed: boolean;
  play: (from: Square, to: Square, promotion?: string) => MoveInfo | null;
  undo: () => void;
  resign: () => void;
  agreeDraw: () => void;
  legalMovesFor: (from: Square) => MoveInfo[];
  getClockMs: (color: Color) => number;
}

function opposite(color: Color): Color {
  return color === "w" ? "b" : "w";
}

function soundVolume(): number {
  const state = useBoardStore.getState();
  return state.soundEnabled ? state.soundVolume : 0;
}

function drawReason(status: GameStatus): EndReason | null {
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

interface ClockRuntime {
  w: number;
  b: number;
  active: Color | null;
  running: boolean;
  last: number;
}

/**
 * Local pass-and-play game with local clocks. The hook owns the chess
 * instance; React state only holds a small snapshot for rendering.
 */
export function useLocalGame(timeControlId: string): LocalGameApi {
  const config = useMemo(() => getClockConfig(timeControlId), [timeControlId]);
  const gameRef = useRef<Chess | null>(null);
  if (gameRef.current === null) gameRef.current = new Chess();
  // start position; the ref is filled lazily on the first render
  const movesRef = useRef<MoveInfo[]>([]);
  const outcomeRef = useRef<GameOutcome | null>(null);
  const clocksRef = useRef<ClockRuntime>({
    w: config.baseMs,
    b: config.baseMs,
    active: null,
    running: false,
    last: 0,
  });

  const buildSnapshot = useCallback((): LocalGameSnapshot => {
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
      outcome: outcomeRef.current,
    };
  }, []);

  // The first render does not need refs: the game is in its starting position.
  const [snapshot, setSnapshot] = useState<LocalGameSnapshot>(() => ({
    fen: new Chess().fen(),
    turn: "w",
    status: "playing",
    moves: [],
    lastMove: null,
    checkSquare: null,
    outcome: null,
  }));

  const finish = useCallback(
    (winner: Color | null, reason: EndReason) => {
      if (outcomeRef.current) return;
      outcomeRef.current = { winner, reason };
      const clocks = clocksRef.current;
      clocks.running = false;
      clocks.active = null;
      setSnapshot(buildSnapshot());
      playSound("gameEnd", soundVolume());
    },
    [buildSnapshot],
  );

  // Authoritative clock ticks. The display reads getClockMs on its own timer.
  useEffect(() => {
    if (config.untimed) return;
    const id = window.setInterval(() => {
      const clocks = clocksRef.current;
      if (!clocks.running || clocks.active === null || outcomeRef.current) return;
      const now = performance.now();
      const elapsed = now - clocks.last;
      clocks.last = now;
      const remaining = Math.max(0, clocks[clocks.active] - elapsed);
      clocks[clocks.active] = remaining;
      if (remaining <= 0) {
        const loser = clocks.active;
        finish(opposite(loser), "timeout");
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [config.untimed, finish]);

  const play = useCallback(
    (from: Square, to: Square, promotion?: string): MoveInfo | null => {
      const game = gameRef.current as Chess;
      if (outcomeRef.current || isGameOver(getStatus(game))) return null;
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
          clocks[mover] = clockAfterMove(remaining, config.incrementMs);
          clocks.active = game.turn();
          clocks.last = now;
        }
      }

      const status = getStatus(game);
      const turn = game.turn();
      if (status === "checkmate") {
        outcomeRef.current = { winner: opposite(turn), reason: "checkmate" };
        clocks.running = false;
        clocks.active = null;
      } else if (isGameOver(status)) {
        const reason = drawReason(status) ?? "agreed-draw";
        outcomeRef.current = { winner: null, reason };
        clocks.running = false;
        clocks.active = null;
      }

      const kind: SoundKind = isGameOver(status)
        ? "gameEnd"
        : status === "check"
          ? "check"
          : move.isCastle
            ? "castle"
            : move.isCapture
              ? "capture"
              : "move";
      playSound(kind, soundVolume());
      setSnapshot(buildSnapshot());
      return move;
    },
    [buildSnapshot, config.incrementMs, config.untimed],
  );

  const undo = useCallback(() => {
    if (outcomeRef.current || movesRef.current.length === 0) return;
    const game = gameRef.current as Chess;
    if (!undoMove(game)) return;
    movesRef.current = movesRef.current.slice(0, -1);
    // Clocks pause after a takeback and resume with the next move.
    const clocks = clocksRef.current;
    clocks.running = false;
    clocks.active = null;
    setSnapshot(buildSnapshot());
  }, [buildSnapshot]);

  const resign = useCallback(() => {
    const game = gameRef.current as Chess;
    if (outcomeRef.current) return;
    finish(opposite(game.turn()), "resign");
  }, [finish]);

  const agreeDraw = useCallback(() => {
    if (outcomeRef.current) return;
    finish(null, "agreed-draw");
  }, [finish]);

  const legalMovesFor = useCallback((from: Square): MoveInfo[] => {
    const game = gameRef.current as Chess;
    return legalMoves(game, from);
  }, []);

  const getClockMs = useCallback(
    (color: Color): number => {
      const clocks = clocksRef.current;
      if (config.untimed) return 0;
      if (clocks.running && clocks.active === color) {
        return Math.max(0, clocks[color] - (performance.now() - clocks.last));
      }
      return clocks[color];
    },
    [config.untimed],
  );

  const api = useMemo<LocalGameApi>(
    () => ({
      snapshot,
      untimed: config.untimed,
      play,
      undo,
      resign,
      agreeDraw,
      legalMovesFor,
      getClockMs,
    }),
    [snapshot, config.untimed, play, undo, resign, agreeDraw, legalMovesFor, getClockMs],
  );

  return api;
}
