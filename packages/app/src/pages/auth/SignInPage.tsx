import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { emailSchema } from "@ply64/core/validators";
import { Button, Input } from "@ply64/ui";
import { AuthCard } from "../../components/auth/AuthCard";
import { TurnstileWidget } from "../../components/auth/TurnstileWidget";
import { isDesktop } from "../../platform";
import { describeAuthError } from "../../services/authErrors";
import { authRedirectUrl } from "../../services/authRedirect";
import { getSupabase, isSupabaseConfigured, turnstileSiteKey } from "../../services/supabase";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";

const FAILURES_KEY = "ply64.signInFailures";

function readFailures(): number {
  try {
    const value = Number(window.localStorage.getItem(FAILURES_KEY) ?? "0");
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

function writeFailures(value: number): void {
  try {
    if (value <= 0) window.localStorage.removeItem(FAILURES_KEY);
    else window.localStorage.setItem(FAILURES_KEY, String(value));
  } catch {
    // Counting failures is best effort.
  }
}

export default function SignInPage() {
  const navigate = useNavigate();
  const status = useAuthStore((state) => state.status);
  const notice = useAuthStore((state) => state.notice);
  const setNotice = useAuthStore((state) => state.setNotice);
  const refresh = useAuthStore((state) => state.refresh);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [failures, setFailures] = useState(readFailures);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const captchaEnabled = Boolean(turnstileSiteKey);
  const showCaptcha = captchaEnabled && failures >= 3;

  if (status === "signed_in") return <Navigate to="/" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!isSupabaseConfigured) {
      setError(en.auth.signIn.unconfigured);
      return;
    }
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) {
      setError(en.auth.errors.invalidEmail);
      return;
    }
    if (!password) {
      setError(en.auth.errors.invalidCredentials);
      return;
    }
    if (showCaptcha && !captchaToken) {
      setError(en.auth.turnstile.required);
      return;
    }
    setBusy(true);
    try {
      const { error: signInError } = await getSupabase().auth.signInWithPassword({
        email: parsedEmail.data,
        password,
        options: captchaToken ? { captchaToken } : undefined,
      });
      if (signInError) {
        const next = failures + 1;
        writeFailures(next);
        setFailures(next);
        setCaptchaToken(null);
        setError(describeAuthError(signInError, en.auth.errors.generic));
        setBusy(false);
        return;
      }
      writeFailures(0);
      setFailures(0);
      await refresh();
      navigate("/", { replace: true });
    } catch {
      setError(en.auth.errors.generic);
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    if (!isSupabaseConfigured) {
      setError(en.auth.signIn.unconfigured);
      return;
    }
    try {
      const { data, error: oauthError } = await getSupabase().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: authRedirectUrl(), skipBrowserRedirect: true },
      });
      if (oauthError || !data?.url) {
        setError(describeAuthError(oauthError, en.auth.errors.generic));
        return;
      }
      if (isDesktop()) window.open(data.url, "_blank", "noopener");
      else window.location.assign(data.url);
    } catch {
      setError(en.auth.errors.generic);
    }
  }

  return (
    <AuthCard title={en.auth.signIn.title} subtitle={en.auth.signIn.subtitle}>
      {notice ? (
        <p role="alert" className="rounded-[var(--radius)] border border-danger/40 bg-bg-2 px-3 py-2 text-sm text-danger">
          {notice}
        </p>
      ) : null}

      <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4" noValidate>
        <Input
          label={en.auth.signIn.emailLabel}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={busy}
        />
        <Input
          label={en.auth.signIn.passwordLabel}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={busy}
        />
        {showCaptcha ? <TurnstileWidget key={failures} onToken={setCaptchaToken} /> : null}
        {error ? (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        ) : null}
        <Button type="submit" fullWidth disabled={busy}>
          {busy ? en.auth.signIn.submitting : en.auth.signIn.submit}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs font-semibold text-text-2">
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
        {en.auth.signIn.or}
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
      </div>

      <Button variant="secondary" fullWidth onClick={() => void handleGoogle()} disabled={busy}>
        {en.auth.signIn.google}
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link
          to="/auth/forgot-password"
          className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {en.auth.signIn.forgot}
        </Link>
        <span className="text-text-2">
          {en.auth.signIn.noAccount}{" "}
          <Link
            to="/auth/sign-up"
            className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {en.auth.signIn.createAccount}
          </Link>
        </span>
      </div>
    </AuthCard>
  );
}
