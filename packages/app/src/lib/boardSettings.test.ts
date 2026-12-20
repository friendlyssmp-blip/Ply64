import { describe, expect, it } from "vitest";
import { DEFAULT_BOARD_SETTINGS, parseBoardSettings } from "./boardSettings";

describe("parseBoardSettings", () => {
  it("returns defaults for missing or invalid values", () => {
    expect(parseBoardSettings(null)).toEqual(DEFAULT_BOARD_SETTINGS);
    expect(parseBoardSettings("nope")).toEqual(DEFAULT_BOARD_SETTINGS);
    expect(parseBoardSettings({ themeId: "pink", soundVolume: 9 })).toEqual({
      ...DEFAULT_BOARD_SETTINGS,
      soundVolume: 1,
    });
  });

  it("keeps valid stored values", () => {
    const parsed = parseBoardSettings({
      themeId: "wood",
      pieceSetId: "bold",
      showCoordinates: false,
      moveInput: "click",
      autoQueen: true,
      confirmResign: false,
      highlightLastMove: false,
      animationSpeed: "fast",
      effectsQuality: "low",
      soundEnabled: false,
      soundVolume: 0.25,
    });
    expect(parsed.themeId).toBe("wood");
    expect(parsed.pieceSetId).toBe("bold");
    expect(parsed.showCoordinates).toBe(false);
    expect(parsed.moveInput).toBe("click");
    expect(parsed.autoQueen).toBe(true);
    expect(parsed.confirmResign).toBe(false);
    expect(parsed.highlightLastMove).toBe(false);
    expect(parsed.animationSpeed).toBe("fast");
    expect(parsed.effectsQuality).toBe("low");
    expect(parsed.soundEnabled).toBe(false);
    expect(parsed.soundVolume).toBe(0.25);
  });
});
