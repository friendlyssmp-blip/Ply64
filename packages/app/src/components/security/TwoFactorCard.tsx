import { useState, type FormEvent } from "react";
import { totpCodeSchema } from "@ply64/core/validators";
import { Button, Card, Input, Modal, useToast } from "@ply64/ui";
import { recordMfaCheck, revokeTrustedDevices } from "../../services/account";
import {
  clearTrustedToken,
  generateAndStoreRecoveryCodes,
  startTotpEnrollment,
  unenrollTotp,
  verifyTotp,
  type TotpEnrollment,
} from "../../services/mfa";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";
import { RecoveryCodeList } from "./RecoveryCodeList";

/** Enables or disables TOTP two-factor authentication. */
export function TwoFactorCard() {
  const factors = useAuthStore((state) => state.factors);
  const refresh = useAuthStore((state) => state.refresh);
  const { toast } = useToast();

  const [enrollment, setEnrollment] = useState<TotpEnrollment | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [disableOpen, setDisableOpen] = useState(false);
  const [disableBusy, setDisableBusy] = useState(false);

  const enabled = factors.length > 0;

  async function startSetup() {
    setError(null);
    setBusy(true);
    try {
      setEnrollment(await startTotpEnrollment());
    } catch {
      setError(en.security.enrollFailed);
    }
    setBusy(false);
  }

  async function confirmSetup(event: FormEvent) {
    event.preventDefault();
    if (!enrollment) return;
    const parsed = totpCodeSchema.safeParse(code);
    if (!parsed.success) {
      setError(en.auth.errors.invalidCode);
      return;
    }
    setBusy(true);
    setError(null);
    const ok = await verifyTotp(enrollment.factorId, parsed.data);
    if (!ok) {
      setBusy(false);
      setError(en.auth.errors.invalidCode);
      return;
    }
    await recordMfaCheck();
    const generated = await generateAndStoreRecoveryCodes().catch(() => null);
    setEnrollment(null);
    setCode("");
    setCodes(generated);
    await refresh();
    setBusy(false);
    toast({ message: en.security.enabled, tone: "success" });
  }

  async function disable() {
    const factor = factors[0];
    if (!factor) return;
    setDisableBusy(true);
    const ok = await unenrollTotp(factor.id);
    if (ok) {
      await revokeTrustedDevices();
      clearTrustedToken();
      await refresh();
      toast({ message: en.security.disabled, tone: "info" });
    } else {
      setError(en.auth.errors.generic);
    }
    setDisableBusy(false);
    setDisableOpen(false);
  }

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">{en.security.twoFactorTitle}</h2>
          <p className="mt-1 text-sm text-text-2">
            {enabled ? en.security.twoFactorDescOn : en.security.twoFactorDescOff}
          </p>
        </div>
        <span
          className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold ${
            enabled ? "border-accent bg-accent text-accent-contrast" : "border-border bg-bg-2 text-text-2"
          }`}
        >
          {enabled ? en.security.twoFactorOn : en.security.twoFactorOff}
        </span>
      </div>

      {codes ? (
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          <h3 className="text-base font-semibold">{en.security.recoveryTitle}</h3>
          <p className="text-sm text-text-2">{en.security.recoveryIntro}</p>
          <RecoveryCodeList codes={codes} />
          <div>
            <Button size="sm" onClick={() => setCodes(null)}>
              {en.security.recoveryDone}
            </Button>
          </div>
        </div>
      ) : null}

      {!enabled && !enrollment && !codes ? (
        <div>
          <Button onClick={() => void startSetup()} disabled={busy}>
            {busy ? en.security.enrolling : en.security.enable}
          </Button>
        </div>
      ) : null}

      {!enabled && enrollment ? (
        <form onSubmit={(event) => void confirmSetup(event)} className="flex flex-col gap-4 border-t border-border pt-4" noValidate>
          <h3 className="text-base font-semibold">{en.security.enrollTitle}</h3>
          <p className="text-sm text-text-2">{en.security.enrollScan}</p>
          <div className="flex flex-wrap items-start gap-4">
            <img
              src={enrollment.qrDataUrl}
              alt={en.security.qrAlt}
              width={224}
              height={224}
              className="rounded-[var(--radius)] border border-border bg-white p-1"
            />
            <div className="flex min-w-[12rem] flex-1 flex-col gap-1">
              <span className="text-sm font-semibold text-text-2">{en.security.manualKey}</span>
              <code className="rounded-[var(--radius)] border border-border bg-bg-2 px-3 py-2 font-mono text-sm break-all text-text-1 select-all">
                {enrollment.secret}
              </code>
            </div>
          </div>
          <Input
            label={en.security.enrollCodeLabel}
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            disabled={busy}
          />
          {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy || code.length !== 6}>
              {en.security.enrollSubmit}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setEnrollment(null);
                setCode("");
                setError(null);
                void refresh();
              }}
            >
              {en.common.cancel}
            </Button>
          </div>
        </form>
      ) : null}

      {enabled && !codes ? (
        <div className="border-t border-border pt-4">
          {error ? <p role="alert" className="mb-2 text-sm text-danger">{error}</p> : null}
          <Button variant="secondary" onClick={() => setDisableOpen(true)}>
            {en.security.disable}
          </Button>
        </div>
      ) : null}

      <Modal
        open={disableOpen}
        onClose={() => setDisableOpen(false)}
        title={en.security.disable}
        closeLabel={en.common.close}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDisableOpen(false)}>
              {en.common.cancel}
            </Button>
            <Button variant="danger" disabled={disableBusy} onClick={() => void disable()}>
              {en.security.disable}
            </Button>
          </>
        }
      >
        <p className="text-sm">{en.security.disableQuestion}</p>
      </Modal>
    </Card>
  );
}
