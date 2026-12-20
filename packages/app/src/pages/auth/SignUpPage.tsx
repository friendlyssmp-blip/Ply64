import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  checkBirthDate,
  checkPassword,
  checkUsername,
  emailSchema,
  isUnder18,
} from "@ply64/core/validators";
import { Button, Input } from "@ply64/ui";
import { AuthCard } from "../../components/auth/AuthCard";
import { PasswordStrengthMeter } from "../../components/auth/PasswordStrengthMeter";
import { TurnstileWidget } from "../../components/auth/TurnstileWidget";
import { isUsernameAvailable } from "../../services/account";
import { describeAuthError } from "../../services/authErrors";
import { authRedirectUrl } from "../../services/authRedirect";
import { checkPasswordBreached } from "../../services/hibp";
import { getSupabase, isSupabaseConfigured, turnstileSiteKey } from "../../services/supabase";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";

export default function SignUpPage() {
  const navigate = useNavigate();
  const status = useAuthStore((state) => state.status);
  const refresh = useAuthStore((state) => state.refresh);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const captchaEnabled = Boolean(turnstileSiteKey);

  if (status === "signed_in") return <Navigate to="/" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setWarning(null);
    if (!isSupabaseConfigured) {
      setError(en.auth.errors.unavailable);
      return;
    }
    const cleanUsername = username.trim();
    if (checkUsername(cleanUsername) !== null) {
      setError(en.auth.errors.invalidUsername);
      return;
    }
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) {
      setError(en.auth.errors.invalidEmail);
      return;
    }
    if (checkPassword(password) !== null) {
      setError(en.auth.errors.weakPassword);
      return;
    }
    if (!ageConfirmed) {
      setError(en.auth.signUp.ageNeed);
      return;
    }
    if (!termsAccepted) {
      setError(en.auth.signUp.termsNeed);
      return;
    }
    const cleanBirth = birthDate.trim();
    if (cleanBirth && checkBirthDate(cleanBirth) !== null) {
      setError(en.auth.signUp.invalidBirthDate);
      return;
    }
    if (captchaEnabled && !captchaToken) {
      setError(en.auth.turnstile.required);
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
      if (!breach.checked) setWarning(en.auth.signUp.breachUnknown);

      const available = await isUsernameAvailable(cleanUsername);
      if (!available) {
        setError(en.auth.signUp.usernameTaken);
        setBusy(false);
        return;
      }

      const chatEnabled = cleanBirth ? !isUnder18(cleanBirth) : true;
      const { data, error: signUpError } = await getSupabase().auth.signUp({
        email: parsedEmail.data,
        password,
        options: {
          data: {
            username: cleanUsername,
            display_name: cleanUsername,
            birth_date: cleanBirth,
            chat_enabled: chatEnabled,
          },
          emailRedirectTo: authRedirectUrl(),
          captchaToken: captchaToken ?? undefined,
        },
      });
      if (signUpError) {
        setError(describeAuthError(signUpError, en.auth.errors.generic));
        setCaptchaToken(null);
        setBusy(false);
        return;
      }
      if (data.session) {
        await refresh();
        navigate("/", { replace: true });
        return;
      }
      navigate(`/auth/verify-email?email=${encodeURIComponent(parsedEmail.data)}`, { replace: true });
    } catch {
      setError(en.auth.errors.generic);
      setBusy(false);
    }
  }

  return (
    <AuthCard title={en.auth.signUp.title} subtitle={en.auth.signUp.subtitle}>
      <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4" noValidate>
        <Input
          label={en.auth.signUp.usernameLabel}
          hint={en.auth.signUp.usernameHint}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          maxLength={20}
          spellCheck={false}
          disabled={busy}
        />
        <Input
          label={en.auth.signUp.emailLabel}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={busy}
        />
        <Input
          label={en.auth.signUp.passwordLabel}
          type="password"
          autoComplete="new-password"
          hint={en.auth.signUp.passwordHint}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={busy}
        />
        {password.length > 0 ? <PasswordStrengthMeter password={password} /> : null}
        <label className="flex cursor-pointer items-center gap-2 text-sm text-text-1">
          <input
            type="checkbox"
            checked={ageConfirmed}
            onChange={(event) => setAgeConfirmed(event.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          {en.auth.signUp.ageLabel}
        </label>
        <Input
          label={en.auth.signUp.birthDateLabel}
          hint={en.auth.signUp.birthDateHint}
          type="date"
          value={birthDate}
          onChange={(event) => setBirthDate(event.target.value)}
          disabled={busy}
        />
        <label className="flex cursor-pointer items-start gap-2 text-sm text-text-1">
          <input
            type="checkbox"
            checked={termsAccepted}
            onChange={(event) => setTermsAccepted(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
          />
          <span>
            {en.auth.signUp.termsPrefix}{" "}
            <Link to="/terms" className="font-semibold text-accent hover:underline">
              {en.auth.signUp.termsLink}
            </Link>{" "}
            {en.auth.signUp.termsAnd}{" "}
            <Link to="/privacy" className="font-semibold text-accent hover:underline">
              {en.auth.signUp.privacyLink}
            </Link>
          </span>
        </label>
        {captchaEnabled ? <TurnstileWidget onToken={setCaptchaToken} /> : null}
        {warning ? (
          <p className="text-sm text-text-2" role="status">
            {warning}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        ) : null}
        <Button type="submit" fullWidth disabled={busy}>
          {busy ? en.auth.signUp.submitting : en.auth.signUp.submit}
        </Button>
      </form>
      <p className="text-sm text-text-2">
        {en.auth.signUp.haveAccount}{" "}
        <Link
          to="/auth/sign-in"
          className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {en.auth.signUp.signIn}
        </Link>
      </p>
    </AuthCard>
  );
}
