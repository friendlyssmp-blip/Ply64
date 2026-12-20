import { useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { AuthCard } from "../../components/auth/AuthCard";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";

/** Landing route while an e-mail link or OAuth code is exchanged for a session. */
export default function AuthCallbackPage() {
  const status = useAuthStore((state) => state.status);
  const notice = useAuthStore((state) => state.notice);
  const refresh = useAuthStore((state) => state.refresh);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (status === "signed_in") return <Navigate to="/" replace />;

  return (
    <AuthCard title={en.pages.callback.title} subtitle={en.pages.callback.subtitle}>
      {notice ? (
        <p role="alert" className="text-sm text-danger">
          {notice}
        </p>
      ) : null}
      <Link
        to="/auth/sign-in"
        className="w-fit text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {en.auth.verifyEmail.backToSignIn}
      </Link>
    </AuthCard>
  );
}
