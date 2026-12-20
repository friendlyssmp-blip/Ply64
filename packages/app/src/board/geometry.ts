import type { Color, Square } from "@ply64/core";
import type { Orientation } from "./options";

export const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

export interface Coords {
  /** Column from the left edge (0-7). */
  col: number;
  /** Row from the top edge (0-7). */
  row: number;
}

export function squareToCoords(square: Square, orientation: Orientation): Coords {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  if (orientation === "white") return { col: file, row: 7 - rank };
  return { col: 7 - file, row: rank };
}

export function coordsToSquare(col: number, row: number, orientation: Orientation): Square | null {
  if (col < 0 || col > 7 || row < 0 || row > 7) return null;
  const file = orientation === "white" ? col : 7 - col;
  const rank = orientation === "white" ? 7 - row : row;
  return `${FILES[file]}${rank + 1}` as Square;
}

/** Parses the piece placement part of a FEN string. */
export interface FenPiece {
  square: Square;
  type: "p" | "n" | "b" | "r" | "q" | "k";
  color: Color;
}

const PIECE_CHARS = new Set(["p", "n", "b", "r", "q", "k"]);

export function parseFen(fen: string): FenPiece[] {
  const placement = fen.split(" ")[0] ?? "";
  const rows = placement.split("/");
  const pieces: FenPiece[] = [];
  rows.forEach((row, rowIndex) => {
    if (rowIndex > 7) return;
    let file = 0;
    for (const char of row) {
      if (char >= "1" && char <= "8") {
        file += Number(char);
        continue;
      }
      const lower = char.toLowerCase();
      if (file < 8 && PIECE_CHARS.has(lower)) {
        pieces.push({
          square: `${FILES[file]}${8 - rowIndex}` as Square,
          type: lower as FenPiece["type"],
          color: char === lower ? "b" : "w",
        });
        file += 1;
      }
    }
  });
  return pieces;
}

export interface DisplaySquare {
  square: Square;
  dark: boolean;
}

function buildDisplaySquares(orientation: Orientation): DisplaySquare[] {
  const squares: DisplaySquare[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = coordsToSquare(col, row, orientation);
      if (!square) continue;
      const file = square.charCodeAt(0) - 97;
      const rank = Number(square[1]) - 1;
      squares.push({ square, dark: (file + rank) % 2 === 0 });
    }
  }
  return squares;
}

export const DISPLAY_SQUARES: Record<Orientation, DisplaySquare[]> = {
  white: buildDisplaySquares("white"),
  black: buildDisplaySquares("black"),
};
