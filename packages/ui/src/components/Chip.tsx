import type { ButtonHTMLAttributes, Ref } from "react";
import { cn } from "../lib/cn";

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function Chip({ selected = false, className, type = "button", ref, ...rest }: ChipProps) {
  return (
    <button
      ref={ref}
      type={type}
      aria-pressed={selected}
      className={cn(
        "inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-semibold",
        "transition-colors duration-[var(--duration-fast)] select-none",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        "disabled:cursor-not-allowed disabled:opacity-50",
        selected
          ? "border-accent bg-accent text-accent-contrast"
          : "border-border bg-bg-2 text-text-2 hover:bg-bg-3 hover:text-text-1",
        className,
      )}
      {...rest}
    />
  );
}
