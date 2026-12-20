import { useEffect, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Button } from "@ply64/ui";
import { AuthCard } from "../../components/auth/AuthCard";
import { describeAuthError } from "../../services/authErrors";
import { authRedirectUrl } from "../../services/authRedirect";
import { getSupabase, isSupabaseConfigured } from "../../services/supabase";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";

const RESEND_COOLDOWN_S = 60;

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const status = useAuthStore((state) => state.status);

  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (status === "signed_in") return <Navigate to="/" replace />;

  async function resend() {
    setError(null);
    setMessage(null);
    if (!isSupabaseConfigured || !email) return;
    setBusy(true);
    try {
      const { error: resendError } = await getSupabase().auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: authRedirectUrl() },
      });
      if (resendError) {
        setError(describeAuthError(resendError, en.auth.errors.generic));
      } else {
        setMessage(en.auth.verifyEmail.sent);
        setCooldown(RESEND_COOLDOWN_S);
      }
    } catch {
      setError(en.auth.errors.generic);
    }
    setBusy(false);
  }

  if (!email) {
    return (
      <AuthCard title={en.auth.verifyEmail.title}>
        <p className="text-sm text-text-2">{en.auth.verifyEmail.missingEmail}</p>
        <Link to="/auth/sign-in" className="text-sm font-semibold text-accent hover:underline">
          {en.auth.verifyEmail.backToSignIn}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={en.auth.verifyEmail.title}>
      <p className="text-sm text-text-1">{en.auth.verifyEmail.body(email)}</p>
      <p className="text-sm text-text-2">{en.auth.verifyEmail.folderHint}</p>
      {message ? (
        <p role="status" className="text-sm text-accent">
          {message}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <Button
        fullWidth
        variant="secondary"
        onClick={() => void resend()}
        disabled={busy || cooldown > 0}
      >
        {busy
          ? en.auth.verifyEmail.resending
          : cooldown > 0
            ? en.auth.verifyEmail.wait(cooldown)
            : en.auth.verifyEmail.resend}
      </Button>
      <Link
        to="/auth/sign-in"
        className="w-fit text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {en.auth.verifyEmail.backToSignIn}
      </Link>
    </AuthCard>
  );
}
