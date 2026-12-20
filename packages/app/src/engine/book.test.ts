import { describe, expect, it } from "vitest";
import { bookMoveWeight, buildBookIndex, findBookMove } from "./book";
import { applyPracticeResult, DEFAULT_PRACTICE_RATING, expectedScore, parsePracticeRating } from "../lib/practiceRating";

describe("opening book", () => {
  const index = buildBookIndex([
    "e2e4 e7e5 g1f3 b8c6",
    "e2e4 e7e5 g1f3 g8f6",
    "e2e4 c7c5 g1f3 d7d6",
    "d2d4 d7d5 c2c4",
  ]);

  it("returns a next move from the book", () => {
    const move = findBookMove(index, ["e2e4", "e7e5"], "balanced", () => 0.5);
    expect(["g1f3"]).toContain(move);
  });

  it("offers every continuation after a prefix and nothing after a leaf", () => {
    expect(index.get("e2e4 e7e5 g1f3")?.sort()).toEqual(["b8c6", "g8f6"]);
    expect(findBookMove(index, ["e2e4", "e7e5", "g1f3", "b8c6"], "balanced", () => 0.5)).toBeNull();
    expect(findBookMove(index, ["a2a3"], "balanced", () => 0.5)).toBeNull();
  });

  it("has starting moves for an empty history", () => {
    expect(index.get("")?.sort()).toEqual(["d2d4", "e2e4"]);
    expect(["d2d4", "e2e4"]).toContain(findBookMove(index, [], "balanced", () => 0.5));
  });

  it("picks by style weights and stays inside the choices", () => {
    for (const roll of [0, 0.2, 0.5, 0.8, 0.999]) {
      const move = findBookMove(index, ["e2e4", "e7e5", "g1f3"], "solid", () => roll);
      expect(move === "b8c6" || move === "g8f6").toBe(true);
    }
    expect(bookMoveWeight("e1g1", "solid", 10)).toBeGreaterThan(bookMoveWeight("a2a3", "solid", 10));
    expect(bookMoveWeight("e2e4", "positional", 0)).toBeGreaterThan(bookMoveWeight("a2a3", "positional", 0));
  });
});

describe("practice rating", () => {
  it("computes expected scores symmetrically", () => {
    expect(expectedScore(1200, 1200)).toBeCloseTo(0.5, 6);
    expect(expectedScore(1400, 1200)).toBeGreaterThan(0.5);
    expect(expectedScore(1200, 1200) + expectedScore(1200, 1200)).toBeCloseTo(1, 6);
  });

  it("rises after a win, falls after a loss and counts games", () => {
    const win = applyPracticeResult(DEFAULT_PRACTICE_RATING, 800, 1);
    expect(win.delta).toBeGreaterThan(0);
    expect(win.next.games).toBe(1);
    const loss = applyPracticeResult(DEFAULT_PRACTICE_RATING, 800, 0);
    expect(loss.delta).toBeLessThan(0);
    const draw = applyPracticeResult(DEFAULT_PRACTICE_RATING, 800, 0.5);
    expect(draw.next.rating).toBe(800);
  });

  it("uses a smaller K factor after ten games", () => {
    const early = applyPracticeResult({ rating: 1000, games: 2 }, 1000, 1);
    const late = applyPracticeResult({ rating: 1000, games: 20 }, 1000, 1);
    expect(early.delta).toBe(16);
    expect(late.delta).toBe(8);
  });

  it("validates stored values", () => {
    expect(parsePracticeRating(null)).toEqual(DEFAULT_PRACTICE_RATING);
    expect(parsePracticeRating({ rating: 1234.4, games: 3.7 })).toEqual({ rating: 1234, games: 3 });
    expect(parsePracticeRating({ rating: "x", games: -2 })).toEqual(DEFAULT_PRACTICE_RATING);
  });
});
