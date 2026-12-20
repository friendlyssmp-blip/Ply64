import type { Color, PieceSymbol } from "@ply64/core";
import type { PieceSetId } from "./options";

/**
 * Original Ply64 piece artwork. One shared geometry, three rendering styles.
 * The artwork is part of the project and uses the same GPL-3.0-or-later license.
 */
const PIECE_PATHS: Record<PieceSymbol, string> = {
  p: "M50 15a11 11 0 1 1 0 22 11 11 0 0 1 0-22zM41 41h18c0 7 3 13 9 20l5 8H27l5-8c6-7 9-13 9-20zM28 68h44v8H28zM22 76h56v11H22z",
  r: "M28 18h11v10h7V18h8v10h7V18h11v23H28zM36 41h28l4 26H32zM28 67h44v9H28zM22 76h56v11H22z",
  n: "M34 78c0-13 5-22 15-28 5-3 6-8 1-12l-10 7-8-12c8 3 14 3 20 0 10-5 22-3 30 6 7 8 9 22 6 39zM27 78h47v9H27zM22 87h56v9H22z",
  b: "M50 11c5 6 8 11 8 16 4 3 7 7 7 12 0 6-4 11-10 14H45c-6-3-10-8-10-14 0-5 3-9 7-12 0-5 3-10 8-16zM37 53h26l4 16H33zM28 69h44v8H28zM22 77h56v10H22z",
  q: "M24 24l9 18 9-25 8 23 8-23 9 25 9-18 3 42H21zM31 63h38l3 10H28zM26 73h48v8H26zM21 81h58v9H21z",
  k: "M45 8h10v9h9v9h-9v11H45V26h-9v-9h9zM36 37h28c1 6 4 11 8 15l5 7H23l5-7c4-4 7-9 8-15zM30 59h40v10H30zM26 69h48v9H26zM21 78h58v11H21z",
};

interface PieceStyle {
  fill: string;
  stroke: string;
  width: number;
}

const PIECE_STYLES: Record<PieceSetId, Record<Color, PieceStyle>> = {
  classic: {
    w: { fill: "#f8f8f4", stroke: "#232323", width: 3.2 },
    b: { fill: "#2a2927", stroke: "#0c0c0b", width: 3.2 },
  },
  bold: {
    w: { fill: "#ffffff", stroke: "#101010", width: 5.5 },
    b: { fill: "#181817", stroke: "#000000", width: 5.5 },
  },
  flat: {
    w: { fill: "#fdfdfb", stroke: "#6f6f69", width: 1.5 },
    b: { fill: "#3c3b3a", stroke: "#1b1b1a", width: 1.5 },
  },
};

export interface PieceProps {
  type: PieceSymbol;
  color: Color;
  set: PieceSetId;
  className?: string;
}

export function Piece({ type, color, set, className }: PieceProps) {
  const style = PIECE_STYLES[set][color];
  return (
    <svg
      viewBox="0 0 100 100"
      className={className ?? "block h-full w-full"}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={PIECE_PATHS[type]}
        fill={style.fill}
        stroke={style.stroke}
        strokeWidth={style.width}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
