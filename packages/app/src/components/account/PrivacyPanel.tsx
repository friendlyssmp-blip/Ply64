import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AsYouType, type CountryCode } from "libphonenumber-js";
import { countryOptions, isUnder18, normalizePhone } from "@ply64/core/validators";
import { Button, Card, Chip, Input, useToast } from "@ply64/ui";
import { MfaChallengeForm } from "../auth/MfaChallengeForm";
import {
  deletePhone,
  getMyPhone,
  savePhone,
  setChatEnabled,
  type PhoneRow,
} from "../../services/account";
import { describeAccountResult } from "../../services/authErrors";
import { activePhoneVerifier } from "../../services/phone";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";

const COUNTRIES = countryOptions();

function LegalCard() {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">{en.privacySettings.legalTitle}</h2>
      <div className="flex flex-wrap gap-4 text-sm">
        <Link to="/terms" className="font-semibold text-accent hover:underline">
          {en.privacySettings.terms}
        </Link>
        <Link to="/privacy" className="font-semibold text-accent hover:underline">
          {en.privacySettings.privacyPolicy}
        </Link>
      </div>
    </Card>
  );
}

function PhoneCard() {
  const { toast } = useToast();
  const [phone, setPhone] = useState<PhoneRow | null>(null);
  const [country, setCountry] = useState<CountryCode>("US");
  const [input, setInput] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void getMyPhone().then((row) => {
      if (active) setPhone(row);
    });
    return () => {
      active = false;
    };
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const e164 = normalizePhone(input, country);
    if (!e164) {
      setError(en.auth.errors.invalidPhone);
      return;
    }
    setBusy(true);
    try {
      const result = await savePhone(e164);
      if (result === "ok") {
        const verification = await activePhoneVerifier.verify(e164);
        setNote(verification.message);
        setPhone(await getMyPhone());
        setInput("");
        toast({ message: en.privacySettings.saved, tone: "success" });
      } else {
        setError(describeAccountResult(result));
      }
    } catch {
      setError(en.auth.errors.generic);
    }
    setBusy(false);
  }

  async function remove() {
    setBusy(true);
    const ok = await deletePhone();
    if (ok) {
      setPhone(null);
      setNote(null);
      toast({ message: en.privacySettings.removed, tone: "info" });
    }
    setBusy(false);
  }

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-bold">{en.privacySettings.phoneTitle}</h2>
        <p className="mt-1 text-sm text-text-2">{en.privacySettings.phoneBody}</p>
      </div>

      {phone ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] border border-border bg-bg-2 px-3 py-2">
          <div>
            <p className="text-sm font-semibold text-text-1">{en.privacySettings.savedMasked(phone.masked)}</p>
            <p className="text-xs text-text-2">
              {phone.verified ? "" : `${en.privacySettings.unverified} · `}
              {en.privacySettings.verifierNote}
            </p>
          </div>
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => void remove()}>
            {en.privacySettings.remove}
          </Button>
        </div>
      ) : (
        <p className="text-sm text-text-2">{en.privacySettings.none}</p>
      )}

      <form onSubmit={(event) => void save(event)} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-text-2">{en.privacySettings.countryLabel}</span>
          <select
            value={country}
            onChange={(event) => {
              setCountry(event.target.value as CountryCode);
              setInput(new AsYouType(event.target.value as CountryCode).input(input));
            }}
            disabled={busy}
            className="h-11 w-full rounded-[var(--radius)] border border-border bg-bg-2 px-3 text-base text-text-1 focus:border-accent focus:outline-2 focus:outline-accent"
          >
            {COUNTRIES.map((option) => (
              <option key={option.code} value={option.code}>
                {option.name} ({option.dial})
              </option>
            ))}
          </select>
        </label>
        <Input
          label={en.privacySettings.phoneLabel}
          value={input}
          onChange={(event) => setInput(new AsYouType(country).input(event.target.value))}
          inputMode="tel"
          autoComplete="tel"
          disabled={busy}
        />
        {note ? <p className="text-sm text-text-2">{note}</p> : null}
        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
        <div>
          <Button type="submit" variant="secondary" disabled={busy || input.trim().length === 0}>
            {busy ? en.privacySettings.saving : en.privacySettings.save}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function ChatCard() {
  const profile = useAuthStore((state) => state.profile);
  const refresh = useAuthStore((state) => state.refresh);
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const enabled = profile?.chat_enabled === true;
  const under18 = isUnder18(profile?.birth_date ?? null);

  async function toggle() {
    if (under18) {
      toast({ message: en.privacySettings.chatLockedUnder18, tone: "info" });
      return;
    }
    setBusy(true);
    const ok = await setChatEnabled(!enabled);
    if (ok) {
      await refresh();
      toast({ message: en.privacySettings.chatUpdated, tone: "success" });
    }
    setBusy(false);
  }

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-bold">{en.privacySettings.chatTitle}</h2>
        <p className="mt-1 text-sm text-text-2">{en.privacySettings.chatDesc}</p>
      </div>
      <div>
        <Chip selected={enabled} onClick={() => void toggle()} disabled={busy}>
          {en.privacySettings.chatLabel}: {enabled ? en.privacySettings.chatOn : en.privacySettings.chatOff}
        </Chip>
      </div>
      {under18 ? <p className="text-sm text-text-2">{en.privacySettings.chatLockedUnder18}</p> : null}
    </Card>
  );
}

/** Privacy settings: optional phone field, default chat and legal links. */
export function PrivacyPanel() {
  const status = useAuthStore((state) => state.status);
  const factors = useAuthStore((state) => state.factors);
  const freshMfa = useAuthStore((state) => state.freshMfa);

  if (status !== "signed_in") {
    return (
      <div className="flex max-w-xl flex-col gap-5">
        <Card className="flex flex-col gap-4">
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
        <LegalCard />
      </div>
    );
  }

  if (factors.length > 0 && !freshMfa) {
    return (
      <div className="flex max-w-xl flex-col gap-5">
        <Card className="flex max-w-md flex-col gap-4">
          <div>
            <h2 className="text-lg font-bold">{en.security.gateTitle}</h2>
            <p className="mt-1 text-sm text-text-2">{en.security.gateBody}</p>
          </div>
          <MfaChallengeForm mode="fresh" />
        </Card>
        <LegalCard />
      </div>
    );
  }

  return (
    <div className="flex max-w-xl flex-col gap-5">
      <PhoneCard />
      <ChatCard />
      <LegalCard />
    </div>
  );
}
