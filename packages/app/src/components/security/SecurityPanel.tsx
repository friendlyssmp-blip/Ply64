import { Link } from "react-router-dom";
import { Card } from "@ply64/ui";
import { MfaChallengeForm } from "../auth/MfaChallengeForm";
import { LoginHistoryCard } from "./LoginHistoryCard";
import { RecoveryCodesCard } from "./RecoveryCodesCard";
import { SessionsCard } from "./SessionsCard";
import { TrustedDevicesCard } from "./TrustedDevicesCard";
import { TwoFactorCard } from "./TwoFactorCard";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";

/**
 * Security settings: 2FA, recovery codes, sessions, trusted devices and
 * sign-in history. Everything behind a fresh 2FA check when TOTP is on.
 */
export function SecurityPanel() {
  const status = useAuthStore((state) => state.status);
  const factors = useAuthStore((state) => state.factors);
  const freshMfa = useAuthStore((state) => state.freshMfa);

  if (status !== "signed_in") {
    return (
      <Card className="flex max-w-xl flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold">{en.account.guestTitle}</h2>
          <p className="mt-1 text-sm text-text-2">{en.account.guestBody}</p>
        </div>
        <div>
          <Link
            to="/auth/sign-in"
            className="inline-flex h-11 items-center justify-center rounded-[var(--radius)] bg-accent px-5 font-semibold text-accent-contrast hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {en.account.signIn}
          </Link>
        </div>
      </Card>
    );
  }

  if (factors.length > 0 && !freshMfa) {
    return (
      <Card className="flex max-w-md flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold">{en.security.gateTitle}</h2>
          <p className="mt-1 text-sm text-text-2">{en.security.gateBody}</p>
        </div>
        <MfaChallengeForm mode="fresh" />
      </Card>
    );
  }

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <TwoFactorCard />
      {factors.length > 0 ? <RecoveryCodesCard /> : null}
      <SessionsCard />
      {factors.length > 0 ? <TrustedDevicesCard /> : null}
      <LoginHistoryCard />
    </div>
  );
}
