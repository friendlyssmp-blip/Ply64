import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { emailSchema } from "@ply64/core/validators";
import { Button, Input } from "@ply64/ui";
import { AuthCard } from "../../components/auth/AuthCard";
import { TurnstileWidget } from "../../components/auth/TurnstileWidget";
import { describeAuthError } from "../../services/authErrors";
import { authRedirectUrl, markRecoveryPending } from "../../services/authRedirect";
import { getSupabase, isSupabaseConfigured, turnstileSiteKey } from "../../services/supabase";
import { en } from "../../strings/en";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const captchaEnabled = Boolean(turnstileSiteKey);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!isSupabaseConfigured) {
      setError(en.auth.errors.unavailable);
      return;
    }
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) {
      setError(en.auth.errors.invalidEmail);
      return;
    }
    if (captchaEnabled && !captchaToken) {
      setError(en.auth.turnstile.required);
      return;
    }
    setBusy(true);
    try {
      markRecoveryPending();
      const { error: resetError } = await getSupabase().auth.resetPasswordForEmail(parsedEmail.data, {
        redirectTo: authRedirectUrl(),
        captchaToken: captchaToken ?? undefined,
      });
      if (resetError && resetError.code === "over_email_send_rate_limit") {
        setError(describeAuthError(resetError, en.auth.errors.generic));
      } else if (resetError && resetError.status !== undefined && resetError.status >= 500) {
        setError(describeAuthError(resetError, en.auth.errors.generic));
      } else {
        setSent(true);
      }
    } catch {
      setError(en.auth.errors.generic);
    }
    setBusy(false);
  }

  return (
    <AuthCard title={en.auth.forgot.title} subtitle={en.auth.forgot.subtitle}>
      {sent ? (
        <p role="status" className="text-sm text-text-1">
          {en.auth.forgot.sent}
        </p>
      ) : (
        <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4" noValidate>
          <Input
            label={en.auth.forgot.emailLabel}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={busy}
          />
          {captchaEnabled ? <TurnstileWidget onToken={setCaptchaToken} /> : null}
          {error ? (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          ) : null}
          <Button type="submit" fullWidth disabled={busy}>
            {busy ? en.auth.forgot.submitting : en.auth.forgot.submit}
          </Button>
        </form>
      )}
      <Link
        to="/auth/sign-in"
        className="w-fit text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {en.auth.forgot.backToSignIn}
      </Link>
    </AuthCard>
  );
}
