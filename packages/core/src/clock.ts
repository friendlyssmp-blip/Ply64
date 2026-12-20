/** Formats remaining time as m:ss, or h:mm:ss when an hour or more remains. */
export function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  if (hours > 0) return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  return `${minutes}:${pad(seconds)}`;
}

/** Formats a clock with tenths of a second when less than 20 seconds remain. */
export function formatClockPrecise(ms: number): string {
  if (ms >= 20_000) return formatClock(ms);
  const safe = Math.max(0, ms);
  const tenths = Math.floor((safe % 1000) / 100);
  const totalSeconds = Math.floor(safe / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}.${tenths}`;
}

/** Returns the remaining time after a move, applying the increment. Never below zero. */
export function clockAfterMove(remainingMs: number, incrementMs: number): number {
  return Math.max(0, remainingMs) + Math.max(0, incrementMs);
}

/** Converts a time control label such as 3+2 or 1 day into milliseconds. */
export function timeControlToMs(baseSeconds: number, incrementSeconds: number): {
  baseMs: number;
  incrementMs: number;
} {
  return {
    baseMs: Math.max(0, baseSeconds) * 1000,
    incrementMs: Math.max(0, incrementSeconds) * 1000,
  };
}
