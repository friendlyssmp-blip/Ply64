import { describe, expect, it } from "vitest";
import {
  Chess,
  getStatus,
  isGameOver,
  legalMoves,
  perft,
  playMove,
  START_FEN,
  undoMove,
} from "./chess";
import { clockAfterMove, formatClock, formatClockPrecise } from "./clock";

function expectPerft(fen: string, depth: number, expected: number) {
  const game = new Chess(fen);
  expect(perft(game, depth)).toBe(expected);
  expect(game.fen()).toBe(fen);
}

describe("chess rules wrapper", () => {
  it("runs perft on the starting position", () => {
    expectPerft(START_FEN, 1, 20);
    expectPerft(START_FEN, 2, 400);
    expectPerft(START_FEN, 3, 8902);
  });

  it("runs perft on Kiwipete", () => {
    const fen = "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1";
    expectPerft(fen, 1, 48);
    expectPerft(fen, 2, 2039);
  });

  it("runs perft on an en passant position", () => {
    const fen = "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1";
    expectPerft(fen, 1, 14);
    expectPerft(fen, 2, 191);
    expectPerft(fen, 3, 2812);
  });

  it("runs perft on a castling and promotion position", () => {
    const fen = "n1n5/PPPk4/8/8/8/8/4Kppp/5N1N b - - 0 1";
    expectPerft(fen, 1, 24);
    expectPerft(fen, 2, 496);
  });

  it("lists legal moves and rejects illegal ones", () => {
    const game = new Chess();
    expect(legalMoves(game, "e2").map((move) => move.to)).toEqual(["e3", "e4"]);
    expect(playMove(game, "e2", "e5")).toBeNull();
    expect(game.fen()).toBe(START_FEN);
  });

  it("supports castling, en passant and promotion", () => {
    const castle = new Chess("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    const castled = playMove(castle, "e1", "g1");
    expect(castled?.san).toBe("O-O");
    expect(castled?.isCastle).toBe(true);

    const enPassant = new Chess("8/8/8/3pP3/8/8/8/K6k w - d6 0 1");
    const ep = playMove(enPassant, "e5", "d6");
    expect(ep?.isEnPassant).toBe(true);
    expect(ep?.captured).toBe("p");

    const promotion = new Chess("8/P6k/8/8/8/8/8/K7 w - - 0 1");
    const promoted = playMove(promotion, "a7", "a8", "n");
    expect(promoted?.promotion).toBe("n");
    expect(promoted?.san).toBe("a8=N");
  });

  it("detects checkmate, stalemate and draws", () => {
    const mate = new Chess("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3");
    expect(getStatus(mate)).toBe("checkmate");
    expect(isGameOver(getStatus(mate))).toBe(true);

    const stalemate = new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1");
    expect(getStatus(stalemate)).toBe("stalemate");

    const insufficient = new Chess("7k/8/6K1/8/8/8/8/8 w - - 0 1");
    expect(getStatus(insufficient)).toBe("insufficient");
  });

  it("undoes a move and restores the position", () => {
    const game = new Chess();
    playMove(game, "e2", "e4");
    const undone = undoMove(game);
    expect(undone?.san).toBe("e4");
    expect(game.fen()).toBe(START_FEN);
  });
});

describe("clock helpers", () => {
  it("formats remaining time", () => {
    expect(formatClock(180_000)).toBe("3:00");
    expect(formatClock(59_001)).toBe("1:00");
    expect(formatClock(3_600_000)).toBe("1:00:00");
    expect(formatClock(-50)).toBe("0:00");
  });

  it("shows tenths under 20 seconds", () => {
    expect(formatClockPrecise(19_450)).toBe("0:19.4");
    expect(formatClockPrecise(20_000)).toBe("0:20");
  });

  it("adds the increment after a move", () => {
    expect(clockAfterMove(2_500, 2_000)).toBe(4_500);
    expect(clockAfterMove(-100, 0)).toBe(0);
  });
});
