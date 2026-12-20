import { cn } from "../lib/cn";

export interface LogoProps {
  size?: number;
  /** Optional brand text shown next to the mark. */
  wordmark?: string;
  className?: string;
}

/** Original Ply64 mark: a simple pawn inside a rounded square. */
export function Logo({ size = 32, wordmark, className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="var(--accent)" />
        <circle cx="16" cy="10.5" r="4" fill="var(--accent-contrast)" />
        <path
          d="M11 24.5c0-4.4 2.2-7.4 5-8.2 2.8.8 5 3.8 5 8.2H11Z"
          fill="var(--accent-contrast)"
        />
        <rect x="9.5" y="24" width="13" height="3" rx="1.5" fill="var(--accent-contrast)" />
      </svg>
      {wordmark ? (
        <span className="text-lg font-bold tracking-tight text-text-1">{wordmark}</span>
      ) : null}
    </span>
  );
}
