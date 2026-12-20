import { Chess, type Color, type PieceSymbol, type Square } from "chess.js";

export { Chess };
export type { Color, PieceSymbol, Square };

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export type GameStatus =
  | "playing"
  | "check"
  | "checkmate"
  | "stalemate"
  | "threefold"
  | "fifty-move"
  | "insufficient";

/** A move summary that does not depend on chess.js internals. */
export interface MoveInfo {
  from: Square;
  to: Square;
  san: string;
  piece: PieceSymbol;
  color: Color;
  captured?: PieceSymbol;
  promotion?: PieceSymbol;
  isCapture: boolean;
  isCastle: boolean;
  isEnPassant: boolean;
  isBigPawn: boolean;
  after: string;
}

export interface BoardPiece {
  square: Square;
  type: PieceSymbol;
  color: Color;
}

function toMoveInfo(move: {
  from: Square;
  to: Square;
  san: string;
  piece: PieceSymbol;
  color: Color;
  captured?: PieceSymbol;
  promotion?: PieceSymbol;
  isCapture(): boolean;
  isKingsideCastle(): boolean;
  isQueensideCastle(): boolean;
  isEnPassant(): boolean;
  isBigPawn(): boolean;
  after: string;
}): MoveInfo {
  const info: MoveInfo = {
    from: move.from,
    to: move.to,
    san: move.san,
    piece: move.piece,
    color: move.color,
    isCapture: move.isCapture(),
    isCastle: move.isKingsideCastle() || move.isQueensideCastle(),
    isEnPassant: move.isEnPassant(),
    isBigPawn: move.isBigPawn(),
    after: move.after,
  };
  if (move.captured) info.captured = move.captured;
  if (move.promotion) info.promotion = move.promotion;
  return info;
}

export function createGame(fen: string = START_FEN): Chess {
  return new Chess(fen);
}

export function legalMoves(game: Chess, from?: Square): MoveInfo[] {
  const moves = from ? game.moves({ square: from, verbose: true }) : game.moves({ verbose: true });
  return moves.map(toMoveInfo);
}

export function isLegalMove(game: Chess, from: Square, to: Square, promotion?: string): boolean {
  return legalMoves(game, from).some(
    (move) => move.to === to && (promotion === undefined || move.promotion === promotion),
  );
}

/** Plays a move. Returns null when the move is not legal. Never throws. */
export function playMove(
  game: Chess,
  from: Square,
  to: Square,
  promotion?: string,
): MoveInfo | null {
  const legal = legalMoves(game, from).filter((move) => move.to === to);
  if (legal.length === 0) return null;

  const chosen = promotion
    ? legal.find((move) => move.promotion === promotion)
    : legal.find((move) => move.promotion === undefined);
  if (!chosen) return null;

  const played = game.move({ from, to, promotion: chosen.promotion });
  return played ? toMoveInfo(played) : null;
}

export function undoMove(game: Chess): MoveInfo | null {
  const undone = game.undo();
  return undone ? toMoveInfo(undone) : null;
}

export function getStatus(game: Chess): GameStatus {
  if (game.isCheckmate()) return "checkmate";
  if (game.isStalemate()) return "stalemate";
  if (game.isInsufficientMaterial()) return "insufficient";
  if (game.isThreefoldRepetition()) return "threefold";
  if (game.isDrawByFiftyMoves() || game.isDraw()) return "fifty-move";
  if (game.isCheck()) return "check";
  return "playing";
}

export function isGameOver(status: GameStatus): boolean {
  return (
    status === "checkmate" ||
    status === "stalemate" ||
    status === "threefold" ||
    status === "fifty-move" ||
    status === "insufficient"
  );
}

export function getBoard(game: Chess): BoardPiece[] {
  const squares = game.board();
  const pieces: BoardPiece[] = [];
  for (const row of squares) {
    for (const cell of row) {
      if (cell) pieces.push({ square: cell.square, type: cell.type, color: cell.color });
    }
  }
  return pieces;
}

export function getPieceAt(game: Chess, square: Square): BoardPiece | null {
  const piece = game.get(square);
  return piece ? { square, type: piece.type, color: piece.color } : null;
}

export function findKing(game: Chess, color: Color): Square | null {
  for (const piece of getBoard(game)) {
    if (piece.type === "k" && piece.color === color) return piece.square;
  }
  return null;
}

/** Counts leaf nodes of the legal move tree. Used by the rules tests. */
export function perft(game: Chess, depth: number): number {
  if (depth === 0) return 1;
  let nodes = 0;
  for (const move of legalMoves(game)) {
    game.move({ from: move.from, to: move.to, promotion: move.promotion });
    nodes += perft(game, depth - 1);
    game.undo();
  }
  return nodes;
}
