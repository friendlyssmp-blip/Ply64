import { useEffect, useState } from "react";
import { formatClockPrecise, type Color } from "@ply64/core";
import { cn } from "@ply64/ui";
import { en } from "../strings/en";

export interface ClockDisplayProps {
  color: Color;
  getClockMs: (color: Color) => number;
  active: boolean;
  running: boolean;
  untimed: boolean;
  gameOver: boolean;
}

/** Shows the remaining time of one side. Only this small component re-renders on ticks. */
export function ClockDisplay({ color, getClockMs, active, running, untimed, gameOver }: ClockDisplayProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    if (untimed || !running) return;
    const id = window.setInterval(() => setTick((value) => value + 1), 100);
    return () => window.clearInterval(id);
  }, [untimed, running]);

  const ms = getClockMs(color);
  const low = !untimed && running && ms < 20_000;

  return (
    <span
      aria-label={color === "w" ? en.game.whiteClock : en.game.blackClock}
      className={cn(
        "inline-flex min-w-[4.75rem] justify-center rounded-md px-2 py-1 font-mono text-base font-bold tabular-nums",
        active && !gameOver ? "bg-bg-3 text-text-1" : "bg-bg-2 text-text-2",
        low && !gameOver ? "text-danger" : null,
      )}
    >
      {untimed ? "∞" : formatClockPrecise(ms)}
    </span>
  );
}
