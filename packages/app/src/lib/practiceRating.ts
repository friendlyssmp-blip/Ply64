import { readJson, writeJson } from "./localStore";

export const PRACTICE_RATING_KEY = "ply64.practice";

/** Local practice rating for bot games. It never touches online ratings. */
export interface PracticeRating {
  rating: number;
  games: number;
}

export const DEFAULT_PRACTICE_RATING: PracticeRating = { rating: 800, games: 0 };

export function parsePracticeRating(raw: unknown): PracticeRating {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const rating = typeof source.rating === "number" && Number.isFinite(source.rating) ? source.rating : DEFAULT_PRACTICE_RATING.rating;
  const games = typeof source.games === "number" && Number.isFinite(source.games) && source.games >= 0 ? Math.floor(source.games) : 0;
  return { rating: Math.max(100, Math.min(3500, Math.round(rating))), games };
}

/** Expected score for player A against player B (Elo formula). */
export function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + 10 ** ((ratingB - ratingA) / 400));
}

/** Updates the practice rating after one bot game. Score is 1, 0.5 or 0. */
export function applyPracticeResult(
  current: PracticeRating,
  botRating: number,
  score: 0 | 0.5 | 1,
): { next: PracticeRating; delta: number } {
  const k = current.games < 10 ? 32 : 16;
  const expected = expectedScore(current.rating, botRating);
  const rawDelta = k * (score - expected);
  const delta = Math.round(rawDelta);
  const next: PracticeRating = {
    rating: Math.max(100, Math.min(3500, current.rating + delta)),
    games: current.games + 1,
  };
  return { next, delta: next.rating - current.rating };
}

export function loadPracticeRating(): PracticeRating {
  return parsePracticeRating(readJson<unknown>(PRACTICE_RATING_KEY, null));
}

export function savePracticeRating(value: PracticeRating): void {
  writeJson(PRACTICE_RATING_KEY, value);
}
