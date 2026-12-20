import type { BotStyle } from "@ply64/core";

/**
 * Lightweight opening book built from the CC0 lichess-org/chess-openings
 * data set (see scripts/build-opening-book.mjs). The book is indexed by
 * the history of UCI moves: prefix -> possible next moves.
 */
export type BookIndex = Map<string, string[]>;

interface RawBook {
  lines: string[];
}

export function buildBookIndex(lines: readonly string[]): BookIndex {
  const index: BookIndex = new Map();
  const add = (prefix: string, next: string) => {
    const choices = index.get(prefix);
    if (!choices) index.set(prefix, [next]);
    else if (!choices.includes(next)) choices.push(next);
  };
  for (const line of lines) {
    const moves = line.split(" ").filter((move) => move.length > 0);
    if (moves.length === 0) continue;
    add("", moves[0]!);
    for (let i = 0; i < moves.length - 1; i += 1) {
      add(moves.slice(0, i + 1).join(" "), moves[i + 1]!);
    }
  }
  return index;
}

let cachedIndex: BookIndex | null = null;

/** Loads the opening book once, on first use (lazy chunk). */
export async function loadOpeningBook(): Promise<BookIndex> {
  if (cachedIndex) return cachedIndex;
  const module = await import("../data/openingBook.json?url");
  const response = await fetch(module.default);
  if (!response.ok) throw new Error(`Opening book failed to load: HTTP ${response.status}`);
  const raw = (await response.json()) as RawBook;
  cachedIndex = buildBookIndex(raw.lines);
  return cachedIndex;
}

function centrality(move: string): number {
  const to = move.slice(2, 4);
  if (to.length !== 2) return 0;
  const file = to.charCodeAt(0) - 97;
  const rank = Number(to[1]);
  const distance = Math.max(Math.abs(file - 3.5), Math.abs(rank - 4.5));
  return Math.max(0, 3.5 - distance);
}

function isCastle(move: string): boolean {
  return move === "e1g1" || move === "e8g8" || move === "e1c1" || move === "e8c8";
}

function isPawnPush(move: string): boolean {
  return move[0] === move[2];
}

/** Style-based weight for one book move. Bigger means more preferred. */
export function bookMoveWeight(move: string, style: BotStyle, ply: number): number {
  const centre = centrality(move);
  switch (style) {
    case "aggressive":
    case "tactical":
      return 1 + centre * 0.3 + (ply >= 4 ? centre * 0.15 : 0);
    case "positional":
      return 1 + centre * 0.4 + (ply < 4 && isPawnPush(move) ? 0.4 : 0);
    case "solid":
      return 1 + (isCastle(move) ? 0.9 : 0) + (isPawnPush(move) ? 0.25 : 0);
    case "balanced":
      return 1 + centre * 0.15;
  }
}

/**
 * Returns the next book move for the move history, or null when the
 * history is not in the book.
 */
export function findBookMove(
  index: BookIndex,
  historyUci: readonly string[],
  style: BotStyle,
  rng: () => number,
): string | null {
  // An empty history uses the empty prefix, so bots with White can open from the book.
  const choices = index.get(historyUci.join(" "));
  if (!choices || choices.length === 0) return null;
  const ply = historyUci.length;

  let total = 0;
  const weights = choices.map((move) => {
    const weight = bookMoveWeight(move, style, ply);
    total += weight;
    return weight;
  });

  let roll = rng() * total;
  for (let i = 0; i < choices.length; i += 1) {
    roll -= weights[i]!;
    if (roll <= 0) return choices[i]!;
  }
  return choices[choices.length - 1]!;
}
