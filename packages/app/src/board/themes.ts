import type { BoardThemeId } from "./options";

export interface BoardTheme {
  id: BoardThemeId;
  light: string;
  dark: string;
  highlightMove: string;
  highlightSelected: string;
  legalDot: string;
  legalCapture: string;
  mark: string;
}

export const BOARD_THEMES: readonly BoardTheme[] = [
  {
    id: "classic",
    light: "#eeeed2",
    dark: "#769656",
    highlightMove: "rgba(255, 255, 80, 0.5)",
    highlightSelected: "rgba(255, 200, 40, 0.45)",
    legalDot: "rgba(0, 0, 0, 0.22)",
    legalCapture: "rgba(0, 0, 0, 0.28)",
    mark: "rgba(235, 80, 70, 0.65)",
  },
  {
    id: "wood",
    light: "#f0d9b5",
    dark: "#b58863",
    highlightMove: "rgba(255, 235, 59, 0.5)",
    highlightSelected: "rgba(255, 170, 20, 0.45)",
    legalDot: "rgba(40, 25, 10, 0.26)",
    legalCapture: "rgba(40, 25, 10, 0.32)",
    mark: "rgba(210, 60, 50, 0.65)",
  },
  {
    id: "blue",
    light: "#dee3e6",
    dark: "#8ca2ad",
    highlightMove: "rgba(255, 235, 59, 0.55)",
    highlightSelected: "rgba(90, 170, 255, 0.5)",
    legalDot: "rgba(20, 40, 60, 0.26)",
    legalCapture: "rgba(20, 40, 60, 0.32)",
    mark: "rgba(235, 80, 70, 0.65)",
  },
  {
    id: "gray",
    light: "#d9d9d9",
    dark: "#8c8c8c",
    highlightMove: "rgba(255, 245, 120, 0.55)",
    highlightSelected: "rgba(255, 200, 40, 0.5)",
    legalDot: "rgba(0, 0, 0, 0.24)",
    legalCapture: "rgba(0, 0, 0, 0.3)",
    mark: "rgba(225, 70, 60, 0.65)",
  },
  {
    id: "rose",
    light: "#f4d7de",
    dark: "#b5657c",
    highlightMove: "rgba(255, 240, 120, 0.55)",
    highlightSelected: "rgba(255, 190, 90, 0.5)",
    legalDot: "rgba(70, 20, 35, 0.28)",
    legalCapture: "rgba(70, 20, 35, 0.34)",
    mark: "rgba(190, 40, 40, 0.65)",
  },
  {
    id: "contrast",
    light: "#fffbd0",
    dark: "#336699",
    highlightMove: "rgba(255, 150, 0, 0.65)",
    highlightSelected: "rgba(255, 120, 0, 0.6)",
    legalDot: "rgba(0, 0, 0, 0.38)",
    legalCapture: "rgba(0, 0, 0, 0.45)",
    mark: "rgba(235, 60, 50, 0.75)",
  },
];

export function findBoardTheme(id: BoardThemeId): BoardTheme {
  return BOARD_THEMES.find((theme) => theme.id === id) ?? BOARD_THEMES[0]!;
}
