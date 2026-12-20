export type TimeControlGroup = "bullet" | "blitz" | "rapid" | "daily";

export interface TimeControl {
  id: string;
  group: TimeControlGroup;
  /** Short notation shown on the chip, for example 3+0 or 1 day. */
  label: string;
  /** Base time in seconds. Zero for daily games (no clock). */
  baseSec: number;
  /** Increment in seconds added after each move. */
  incrementSec: number;
  untimed: boolean;
}

export const TIME_CONTROLS: readonly TimeControl[] = [
  { id: "bullet-1-0", group: "bullet", label: "1+0", baseSec: 60, incrementSec: 0, untimed: false },
  { id: "bullet-2-1", group: "bullet", label: "2+1", baseSec: 120, incrementSec: 1, untimed: false },
  { id: "blitz-3-0", group: "blitz", label: "3+0", baseSec: 180, incrementSec: 0, untimed: false },
  { id: "blitz-3-2", group: "blitz", label: "3+2", baseSec: 180, incrementSec: 2, untimed: false },
  { id: "blitz-5-0", group: "blitz", label: "5+0", baseSec: 300, incrementSec: 0, untimed: false },
  { id: "rapid-10-0", group: "rapid", label: "10+0", baseSec: 600, incrementSec: 0, untimed: false },
  { id: "rapid-15-10", group: "rapid", label: "15+10", baseSec: 900, incrementSec: 10, untimed: false },
  { id: "daily-1", group: "daily", label: "1 day", baseSec: 0, incrementSec: 0, untimed: true },
  { id: "daily-3", group: "daily", label: "3 days", baseSec: 0, incrementSec: 0, untimed: true },
];

export interface ClockConfig {
  baseMs: number;
  incrementMs: number;
  untimed: boolean;
}

export function getClockConfig(id: string): ClockConfig {
  const control = findTimeControl(id);
  if (!control || control.untimed) return { baseMs: 0, incrementMs: 0, untimed: true };
  return {
    baseMs: control.baseSec * 1000,
    incrementMs: control.incrementSec * 1000,
    untimed: false,
  };
}

export const DEFAULT_TIME_CONTROL_ID = "blitz-3-0";

export const TIME_CONTROL_GROUPS: readonly TimeControlGroup[] = ["bullet", "blitz", "rapid", "daily"];

export function findTimeControl(id: string | null | undefined): TimeControl | undefined {
  if (!id) return undefined;
  return TIME_CONTROLS.find((control) => control.id === id);
}

/** Quick chips shown on the Home card: one per group. */
export const HOME_TIME_CONTROL_IDS = ["bullet-1-0", "blitz-3-0", "rapid-10-0", "daily-1"] as const;
