import type { ReactNode } from "react";
import { Card } from "@ply64/ui";

export interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

/** Centered card used by the sign-in, sign-up and recovery screens. */
export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div>
        <h1 className="text-[28px] leading-tight font-bold tracking-tight">{title}</h1>
        {subtitle ? <p className="mt-1 text-base text-text-2">{subtitle}</p> : null}
      </div>
      <Card className="flex flex-col gap-4">{children}</Card>
    </div>
  );
}
