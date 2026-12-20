import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius)] border border-border bg-bg-1 p-5 shadow-[var(--shadow-1)]",
        className,
      )}
      {...rest}
    />
  );
}
