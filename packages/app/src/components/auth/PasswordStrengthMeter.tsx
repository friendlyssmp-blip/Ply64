import { cn } from "@ply64/ui";
import { measurePasswordStrength, PASSWORD_MIN } from "@ply64/core/validators";
import { en } from "../../strings/en";

const BAR_COLORS = ["bg-danger", "bg-danger", "bg-warning", "bg-accent", "bg-accent"];

export interface PasswordStrengthMeterProps {
  password: string;
}

/** Local password strength bar and rule hints. */
export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const strength = measurePasswordStrength(password);
  const label = en.auth.strength[strength.label];
  const bars = strength.score + 1;

  return (
    <div className="flex flex-col gap-2" aria-live="polite">
      <div className="flex items-center gap-2">
        <div
          className="flex flex-1 gap-1"
          role="meter"
          aria-label={en.auth.strength.label}
          aria-valuemin={0}
          aria-valuemax={4}
          aria-valuenow={strength.score}
        >
          {[0, 1, 2, 3].map((index) => (
            <span
              key={index}
              aria-hidden="true"
              className={cn(
                "h-1.5 flex-1 rounded-full",
                index < bars ? (BAR_COLORS[strength.score] ?? "bg-danger") : "bg-bg-3",
              )}
            />
          ))}
        </div>
        <span className="w-20 text-right text-xs font-semibold text-text-2">{label}</span>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-2">
        <li className={password.length >= PASSWORD_MIN ? "text-text-1" : undefined}>
          {password.length >= PASSWORD_MIN ? "✓" : "•"} {en.auth.strength.lengthRule}
        </li>
        <li className={strength.hasVariety ? "text-text-1" : undefined}>
          {strength.hasVariety ? "✓" : "•"} {en.auth.strength.varietyRule}
        </li>
        <li className={password.length > 0 && !strength.looksCommon ? "text-text-1" : undefined}>
          {password.length > 0 && !strength.looksCommon ? "✓" : "•"} {en.auth.strength.commonRule}
        </li>
      </ul>
    </div>
  );
}
