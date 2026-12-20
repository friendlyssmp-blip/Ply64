export type TimeControlGroup = "bullet" | "blitz" | "rapid" | "daily";

export interface TimeControl {
  id: string;
  group: TimeControlGroup;
  /** Short notation shown on the chip, for example 3+0 or 1 day. */
  label: string;
}

export const TIME_CONTROLS: readonly TimeControl[] = [
  { id: "bullet-1-0", group: "bullet", label: "1+0" },
  { id: "bullet-2-1", group: "bullet", label: "2+1" },
  { id: "blitz-3-0", group: "blitz", label: "3+0" },
  { id: "blitz-3-2", group: "blitz", label: "3+2" },
  { id: "blitz-5-0", group: "blitz", label: "5+0" },
  { id: "rapid-10-0", group: "rapid", label: "10+0" },
  { id: "rapid-15-10", group: "rapid", label: "15+10" },
  { id: "daily-1", group: "daily", label: "1 day" },
  { id: "daily-3", group: "daily", label: "3 days" },
];

export const DEFAULT_TIME_CONTROL_ID = "blitz-3-0";

export const TIME_CONTROL_GROUPS: readonly TimeControlGroup[] = ["bullet", "blitz", "rapid", "daily"];

export function findTimeControl(id: string | null | undefined): TimeControl | undefined {
  if (!id) return undefined;
  return TIME_CONTROLS.find((control) => control.id === id);
}

/** Quick chips shown on the Home card: one per group. */
export const HOME_TIME_CONTROL_IDS = ["bullet-1-0", "blitz-3-0", "rapid-10-0", "daily-1"] as const;
