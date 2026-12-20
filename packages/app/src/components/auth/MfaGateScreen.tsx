import { AuthCard } from "./AuthCard";
import { MfaChallengeForm } from "./MfaChallengeForm";
import { en } from "../../strings/en";

/** Full-screen TOTP challenge shown while a signed-in user waits for AAL2. */
export function MfaGateScreen() {
  return (
    <div className="flex min-h-dvh items-center justify-center overflow-y-auto bg-bg-0 p-4 text-text-1">
      <div className="w-full max-w-md">
        <AuthCard title={en.auth.mfa.title} subtitle={en.auth.mfa.prompt}>
          <MfaChallengeForm mode="gate" />
        </AuthCard>
      </div>
    </div>
  );
}
