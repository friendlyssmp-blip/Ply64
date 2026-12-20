/**
 * Minimal UCI protocol parsers. Pure functions, no I/O.
 * The engine worker input/output is plain text lines.
 */

export type UciScore = { type: "cp"; value: number } | { type: "mate"; value: number };

export interface UciInfo {
  depth?: number;
  seldepth?: number;
  multipv?: number;
  score?: UciScore;
  nodes?: number;
  nps?: number;
  hashfull?: number;
  timeMs?: number;
  pv?: string[];
}

export interface UciBestMove {
  best: string;
  ponder?: string;
}

function toInt(token: string | undefined): number | undefined {
  if (token === undefined) return undefined;
  const value = Number(token);
  return Number.isFinite(value) ? value : undefined;
}

/** Parses an `info ...` line. Returns null for non-info lines and for `info string`. */
export function parseUciInfo(line: string): UciInfo | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("info ")) return null;
  const tokens = trimmed.split(/\s+/);
  if (tokens[1] === "string") return null;

  const info: UciInfo = {};
  let i = 1;
  while (i < tokens.length) {
    const token = tokens[i];
    switch (token) {
      case "depth":
        info.depth = toInt(tokens[i + 1]);
        i += 2;
        break;
      case "seldepth":
        info.seldepth = toInt(tokens[i + 1]);
        i += 2;
        break;
      case "multipv":
        info.multipv = toInt(tokens[i + 1]);
        i += 2;
        break;
      case "nodes":
        info.nodes = toInt(tokens[i + 1]);
        i += 2;
        break;
      case "nps":
        info.nps = toInt(tokens[i + 1]);
        i += 2;
        break;
      case "hashfull":
        info.hashfull = toInt(tokens[i + 1]);
        i += 2;
        break;
      case "time":
        info.timeMs = toInt(tokens[i + 1]);
        i += 2;
        break;
      case "score": {
        const kind = tokens[i + 1];
        const value = toInt(tokens[i + 2]);
        if (value !== undefined && (kind === "cp" || kind === "mate")) {
          info.score = { type: kind, value };
        }
        i += 3;
        break;
      }
      case "pv":
        info.pv = tokens.slice(i + 1).filter((move) => move.length > 0);
        i = tokens.length;
        break;
      default:
        // currmove, currmovenumber, tbhits, seldepth related extras, bounds...
        i += 1;
        break;
    }
  }
  return info;
}

/** Parses a `bestmove <move> [ponder <move>]` line. */
export function parseBestMove(line: string): UciBestMove | null {
  const tokens = line.trim().split(/\s+/);
  if (tokens[0] !== "bestmove") return null;
  const best = tokens[1];
  if (!best || best === "(none)") return null;
  const ponderIndex = tokens.indexOf("ponder");
  const ponder = ponderIndex >= 0 ? tokens[ponderIndex + 1] : undefined;
  return ponder ? { best, ponder } : { best };
}

/** Converts a UCI move like e7e8q into a from/to/promotion tuple. */
export function splitUciMove(move: string): {
  from: string;
  to: string;
  promotion?: "q" | "r" | "b" | "n";
} | null {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move)) return null;
  const from = move.slice(0, 2);
  const to = move.slice(2, 4);
  const suffix = move.slice(4);
  if (suffix === "q" || suffix === "r" || suffix === "b" || suffix === "n") {
    return { from, to, promotion: suffix };
  }
  return { from, to };
}

/** Turns a centipawn score into a white-relative evaluation in pawns. */
export function scoreToPawns(score: UciScore, sideToMove: "w" | "b"): number {
  if (score.type === "mate") {
    const magnitude = 100;
    const signed = score.value >= 0 ? magnitude : -magnitude;
    return sideToMove === "w" ? signed : -signed;
  }
  const pawns = score.value / 100;
  return sideToMove === "w" ? pawns : -pawns;
}
