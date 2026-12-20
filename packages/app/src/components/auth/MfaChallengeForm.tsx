import { useState, type FormEvent } from "react";
import { normalizeRecoveryCode, totpCodeSchema } from "@ply64/core/validators";
import { Button, Input, useToast } from "@ply64/ui";
import { recordMfaCheck, redeemRecoveryCode } from "../../services/account";
import { describeAccountResult } from "../../services/authErrors";
import { sha256Hex } from "../../services/crypto";
import { clearTrustedToken, trustThisDevice, verifyTotp } from "../../services/mfa";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";

export interface MfaChallengeFormProps {
  mode: "gate" | "fresh";
  onVerified?: () => void;
}

/** TOTP code entry with recovery-code fallback. Used by the gate and fresh checks. */
export function MfaChallengeForm({ mode, onVerified }: MfaChallengeFormProps) {
  const factors = useAuthStore((state) => state.factors);
  const userId = useAuthStore((state) => state.userId);
  const refresh = useAuthStore((state) => state.refresh);
  const setFreshMfa = useAuthStore((state) => state.setFreshMfa);
  const signOut = useAuthStore((state) => state.signOut);
  const { toast } = useToast();

  const [code, setCode] = useState("");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");
  const [trust, setTrust] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const factor = factors[0];

  async function submitTotp(event: FormEvent) {
    event.preventDefault();
    if (!factor) return;
    const parsed = totpCodeSchema.safeParse(code);
    if (!parsed.success) {
      setError(en.auth.errors.invalidCode);
      return;
    }
    setBusy(true);
    setError(null);
    const ok = await verifyTotp(factor.id, parsed.data);
    if (!ok) {
      setBusy(false);
      setError(en.auth.errors.invalidCode);
      return;
    }
    await recordMfaCheck();
    if (mode === "gate" && trust && userId) await trustThisDevice(userId);
    setFreshMfa(true);
    setCode("");
    setBusy(false);
    await refresh();
    if (mode === "fresh") {
      toast({ message: en.auth.mfa.freshDone, tone: "success" });
      onVerified?.();
    }
  }

  async function submitRecovery(event: FormEvent) {
    event.preventDefault();
    const normalized = normalizeRecoveryCode(recoveryCode);
    if (!normalized) {
      setError(en.auth.mfa.recoveryInvalid);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await redeemRecoveryCode(await sha256Hex(normalized));
      if (result === "ok") {
        clearTrustedToken();
        setRecoveryCode("");
        setFreshMfa(true);
        toast({ message: en.auth.mfa.recoveryOk, tone: "success" });
        await refresh();
        onVerified?.();
        return;
      }
      setError(result === "rate_limited" ? describeAccountResult(result) : en.auth.mfa.recoveryInvalid);
    } catch {
      setError(en.auth.errors.generic);
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-4 text-text-1">
      {recoveryMode ? (
        <form onSubmit={(event) => void submitRecovery(event)} className="flex flex-col gap-4" noValidate>
          <Input
            label={en.auth.mfa.recoveryLabel}
            hint={en.auth.mfa.recoveryHint}
            value={recoveryCode}
            onChange={(event) => setRecoveryCode(event.target.value)}
            autoComplete="one-time-code"
            spellCheck={false}
            placeholder="XXXX-XXXX-XXXX"
            error={error ?? undefined}
            disabled={busy}
          />
          <Button type="submit" disabled={busy || recoveryCode.trim().length === 0}>
            {busy ? en.auth.mfa.verifying : en.auth.mfa.recoverySubmit}
          </Button>
          <button
            type="button"
            onClick={() => {
              setRecoveryMode(false);
              setError(null);
            }}
            className="w-fit cursor-pointer text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {en.auth.mfa.recoveryBack}
          </button>
        </form>
      ) : (
        <form onSubmit={(event) => void submitTotp(event)} className="flex flex-col gap-4" noValidate>
          <Input
            label={en.auth.mfa.codeLabel}
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            error={error ?? undefined}
            disabled={busy}
          />
          {mode === "gate" ? (
            <label className="flex cursor-pointer items-center gap-2 text-sm text-text-2">
              <input
                type="checkbox"
                checked={trust}
                onChange={(event) => setTrust(event.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              {en.auth.mfa.trustLabel}
            </label>
          ) : null}
          <Button type="submit" disabled={busy || code.length !== 6}>
            {busy ? en.auth.mfa.verifying : en.auth.mfa.verify}
          </Button>
          <button
            type="button"
            onClick={() => {
              setRecoveryMode(true);
              setError(null);
            }}
            className="w-fit cursor-pointer text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {en.auth.mfa.recoveryToggle}
          </button>
        </form>
      )}

      {mode === "gate" ? (
        <button
          type="button"
          onClick={() => void signOut("local")}
          className="w-fit cursor-pointer text-sm font-semibold text-text-2 hover:text-text-1 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {en.auth.mfa.signOut}
        </button>
      ) : null}
    </div>
  );
}
