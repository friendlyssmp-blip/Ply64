import { describe, expect, it } from "vitest";
import { BOTS, BOT_LEVELS, findBot } from "./bots";
import { bookWillingness, selectBotMove, thinkingDelayMs, type CandidateLine } from "./botLogic";
import { parseBestMove, parseUciInfo, scoreToPawns, splitUciMove } from "./uci";

describe("UCI parsing", () => {
  it("parses an info line with score, depth and pv", () => {
    const info = parseUciInfo(
      "info depth 12 seldepth 18 multipv 2 score cp 34 nodes 123456 nps 250000 hashfull 12 time 500 pv e2e4 e7e5 g1f3",
    );
    expect(info).not.toBeNull();
    expect(info?.depth).toBe(12);
    expect(info?.seldepth).toBe(18);
    expect(info?.multipv).toBe(2);
    expect(info?.score).toEqual({ type: "cp", value: 34 });
    expect(info?.pv).toEqual(["e2e4", "e7e5", "g1f3"]);
    expect(info?.nodes).toBe(123456);
    expect(info?.timeMs).toBe(500);
  });

  it("parses a mate score", () => {
    const info = parseUciInfo("info depth 9 score mate -3 pv h2h1q");
    expect(info?.score).toEqual({ type: "mate", value: -3 });
    expect(info?.multipv).toBeUndefined();
    expect(info?.pv).toEqual(["h2h1q"]);
  });

  it("ignores info string lines and other lines", () => {
    expect(parseUciInfo("info string Network replica 1: Local memory.")).toBeNull();
    expect(parseUciInfo("bestmove e2e4")).toBeNull();
  });

  it("parses bestmove with and without ponder", () => {
    expect(parseBestMove("bestmove e2e4 ponder e7e5")).toEqual({ best: "e2e4", ponder: "e7e5" });
    expect(parseBestMove("bestmove g1f3")).toEqual({ best: "g1f3" });
    expect(parseBestMove("bestmove (none)")).toBeNull();
    expect(parseBestMove("info depth 1")).toBeNull();
  });

  it("splits UCI moves and rejects bad input", () => {
    expect(splitUciMove("e2e4")).toEqual({ from: "e2", to: "e4" });
    expect(splitUciMove("e7e8q")).toEqual({ from: "e7", to: "e8", promotion: "q" });
    expect(splitUciMove("e7e8k")).toBeNull();
    expect(splitUciMove("z9z9")).toBeNull();
  });

  it("converts scores to white-relative pawns", () => {
    expect(scoreToPawns({ type: "cp", value: 50 }, "w")).toBe(0.5);
    expect(scoreToPawns({ type: "cp", value: 50 }, "b")).toBe(-0.5);
    expect(scoreToPawns({ type: "mate", value: 2 }, "b")).toBe(-100);
  });
});

describe("bot roster", () => {
  it("has 20 bots across 5 levels, 4 per level", () => {
    expect(BOTS).toHaveLength(20);
    expect(BOT_LEVELS).toHaveLength(5);
    for (const level of [1, 2, 3, 4, 5] as const) {
      expect(BOTS.filter((bot) => bot.level === level)).toHaveLength(4);
    }
  });

  it("uses unique ids, names and avatars", () => {
    expect(new Set(BOTS.map((bot) => bot.id)).size).toBe(20);
    expect(new Set(BOTS.map((bot) => bot.name)).size).toBe(20);
    expect(new Set(BOTS.map((bot) => bot.avatar)).size).toBe(20);
    expect(findBot("halcyon")?.level).toBe(5);
    expect(findBot("missing")).toBeUndefined();
  });

  it("keeps ratings inside the level range and engine options valid", () => {
    for (const bot of BOTS) {
      const info = BOT_LEVELS.find((item) => item.level === bot.level);
      expect(info).toBeDefined();
      expect(bot.rating).toBeGreaterThanOrEqual(info!.ratingMin);
      expect(bot.rating).toBeLessThanOrEqual(info!.ratingMax);
      expect(bot.engine.skill).toBeGreaterThanOrEqual(0);
      expect(bot.engine.skill).toBeLessThanOrEqual(20);
      expect(bot.engine.multiPv).toBeGreaterThanOrEqual(1);
      expect(bot.engine.mistakeProb).toBeGreaterThanOrEqual(0);
      expect(bot.engine.mistakeProb).toBeLessThanOrEqual(1);
      if (bot.engine.limitStrength) {
        expect(bot.engine.elo).toBeGreaterThanOrEqual(1320);
        expect(bot.engine.elo).toBeLessThanOrEqual(3190);
      }
      expect(bot.engine.depth !== undefined || bot.engine.movetimeMs !== undefined).toBe(true);
      expect(bot.chat.greeting.length).toBeGreaterThan(0);
    }
  });

  it("matches the level specifications", () => {
    for (const bot of BOTS.filter((item) => item.level === 1)) {
      expect(bot.engine.skill).toBeLessThanOrEqual(2);
      expect(bot.engine.depth).toBeLessThanOrEqual(2);
      expect(bot.engine.mistakeProb).toBeGreaterThanOrEqual(0.25);
      expect(bot.engine.mistakeProb).toBeLessThanOrEqual(0.4);
    }
    for (const bot of BOTS.filter((item) => item.level === 2)) {
      expect(bot.engine.limitStrength).toBe(true);
      expect(bot.engine.depth).toBeGreaterThanOrEqual(3);
      expect(bot.engine.depth).toBeLessThanOrEqual(5);
    }
    for (const bot of BOTS.filter((item) => item.level === 3)) {
      expect(bot.engine.movetimeMs).toBeGreaterThanOrEqual(200);
      expect(bot.engine.movetimeMs).toBeLessThanOrEqual(500);
    }
    for (const bot of BOTS.filter((item) => item.level === 4)) {
      expect(bot.engine.movetimeMs).toBeGreaterThanOrEqual(500);
      expect(bot.engine.movetimeMs).toBeLessThanOrEqual(1000);
    }
    for (const bot of BOTS.filter((item) => item.level === 5)) {
      expect(bot.engine.limitStrength).toBe(false);
      expect(bot.engine.movetimeMs).toBeGreaterThan(0);
    }
  });
});

describe("bot move choice", () => {
  const config = {
    skill: 20,
    limitStrength: false,
    movetimeMs: 200,
    multiPv: 3,
    mistakeProb: 0.5,
    randomMoveProb: 0,
    thinkMinMs: 300,
    thinkMaxMs: 600,
  };
  const candidates: CandidateLine[] = [
    { uci: "e2e4", score: { type: "cp", value: 30 }, multipv: 1 },
    { uci: "d2d4", score: { type: "cp", value: 25 }, multipv: 2 },
    { uci: "g1f3", score: { type: "cp", value: 20 }, multipv: 3 },
  ];
  const legal = ["e2e4", "d2d4", "g1f3", "a2a3"];

  it("plays the best line without a mistake roll", () => {
    expect(selectBotMove(config, candidates, legal, () => 0.99)).toBe("e2e4");
  });

  it("picks a runner-up line on a mistake roll", () => {
    // First roll is the mistake roll (0.1 < 0.5), second picks the runner-up.
    const rolls = [0.1, 0.2];
    let i = 0;
    const rng = () => rolls[i++] ?? 0.2;
    expect(selectBotMove(config, candidates, legal, rng)).toBe("d2d4");
  });

  it("picks the third line for high mistake rolls", () => {
    const rolls = [0.1, 0.9];
    let i = 0;
    const rng = () => rolls[i++] ?? 0.9;
    expect(selectBotMove(config, candidates, legal, rng)).toBe("g1f3");
  });

  it("can pick any legal move for beginners", () => {
    const beginner = { ...config, randomMoveProb: 1, mistakeProb: 0 };
    expect(selectBotMove(beginner, candidates, legal, () => 0.8)).toBe("a2a3");
  });

  it("falls back to a legal move when there are no usable candidates", () => {
    expect(selectBotMove(config, [], legal, () => 0.99)).toBe("a2a3");
    expect(selectBotMove(config, candidates, [], () => 0.5)).toBeNull();
  });
});

describe("human-like thinking time", () => {
  it("is shorter in the opening book and longer in complex positions", () => {
    const config = {
      skill: 20,
      limitStrength: false,
      movetimeMs: 200,
      multiPv: 1,
      mistakeProb: 0,
      randomMoveProb: 0,
      thinkMinMs: 600,
      thinkMaxMs: 600,
    };
    const book = thinkingDelayMs(config, { ply: 2, legalMoveCount: 20, inCheck: false, hasCapture: false, fromBook: true }, () => 0.5);
    const opening = thinkingDelayMs(config, { ply: 3, legalMoveCount: 20, inCheck: false, hasCapture: false, fromBook: false }, () => 0.5);
    const complex = thinkingDelayMs(config, { ply: 30, legalMoveCount: 40, inCheck: true, hasCapture: true, fromBook: false }, () => 0.5);
    expect(book).toBeLessThan(opening);
    expect(complex).toBeGreaterThan(opening);
  });

  it("scales book use by style", () => {
    expect(bookWillingness("positional", 0.8)).toBe(0.8);
    expect(bookWillingness("tactical", 0.8)).toBeLessThan(0.8);
  });
});
