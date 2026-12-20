import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { checkPassword } from "@ply64/core/validators";
import { Button, Input, useToast } from "@ply64/ui";
import { AuthCard } from "../../components/auth/AuthCard";
import { PasswordStrengthMeter } from "../../components/auth/PasswordStrengthMeter";
import { describeAuthError } from "../../services/authErrors";
import { checkPasswordBreached } from "../../services/hibp";
import { getSupabase, isSupabaseConfigured } from "../../services/supabase";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const status = useAuthStore((state) => state.status);

  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status !== "signed_in") {
    return (
      <AuthCard title={en.auth.reset.title}>
        <p className="text-sm text-text-2">{en.auth.reset.invalidLink}</p>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/auth/forgot-password"
            className="inline-flex h-11 items-center justify-center rounded-[var(--radius)] bg-accent px-5 font-semibold text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {en.auth.reset.requestNew}
          </Link>
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center rounded-[var(--radius)] bg-bg-3 px-5 font-semibold text-text-1 transition-colors hover:bg-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {en.auth.reset.backHome}
          </Link>
        </div>
      </AuthCard>
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!isSupabaseConfigured) {
      setError(en.auth.errors.unavailable);
      return;
    }
    if (checkPassword(password) !== null) {
      setError(en.auth.errors.weakPassword);
      return;
    }
    setBusy(true);
    try {
      const breach = await checkPasswordBreached(password);
      if (breach.breached) {
        setError(en.auth.signUp.breachError);
        setBusy(false);
        return;
      }
      const { error: updateError } = await getSupabase().auth.updateUser({ password });
      if (updateError) {
        setError(describeAuthError(updateError, en.auth.errors.generic));
        setBusy(false);
        return;
      }
      toast({ message: en.auth.reset.success, tone: "success" });
      navigate("/", { replace: true });
    } catch {
      setError(en.auth.errors.generic);
      setBusy(false);
    }
  }

  return (
    <AuthCard title={en.auth.reset.title} subtitle={en.auth.reset.subtitle}>
      <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4" noValidate>
        <Input
          label={en.auth.reset.passwordLabel}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={busy}
        />
        {password.length > 0 ? <PasswordStrengthMeter password={password} /> : null}
        {error ? (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        ) : null}
        <Button type="submit" fullWidth disabled={busy}>
          {busy ? en.auth.reset.submitting : en.auth.reset.submit}
        </Button>
      </form>
    </AuthCard>
  );
}
