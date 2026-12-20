import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-4 py-10 text-center",
        className,
      )}
    >
      {Icon ? (
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-bg-2 text-text-3">
          <Icon size={26} aria-hidden="true" />
        </span>
      ) : null}
      <h3 className="text-xl font-semibold text-text-1">{title}</h3>
      {description ? <p className="max-w-md text-sm text-text-2">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
