import { lazy, Suspense, useEffect } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import { ToastProvider } from "@ply64/ui";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AppShell } from "./components/layout/AppShell";
import { useThemeEffect } from "./hooks/useThemeEffect";
import {
  AnalysisPage,
  AuthCallbackPage,
  BotGamePage,
  ForgotPasswordPage,
  FriendsPage,
  HomePage,
  LearnPage,
  LocalGamePage,
  NotFoundPage,
  PlayPage,
  PrivacyPage,
  ProfilePage,
  PuzzlesPage,
  ResetPasswordPage,
  SettingsPage,
  SignInPage,
  SignUpPage,
  TermsPage,
  VerifyEmailPage,
} from "./routes";
import { initAuth, useAuthStore } from "./stores/authStore";
import { en } from "./strings/en";

const MfaGateScreen = lazy(() =>
  import("./components/auth/MfaGateScreen").then((module) => ({ default: module.MfaGateScreen })),
);

/**
 * Root component used by both the web build and the Electron shell.
 * Hash routing keeps every route working from file:// and from any static host.
 */
export function App() {
  useThemeEffect();
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    void initAuth();
  }, []);

  return (
    <ErrorBoundary>
      <ToastProvider closeLabel={en.common.close}>
        {status === "mfa_required" ? (
          <Suspense fallback={null}>
            <MfaGateScreen />
          </Suspense>
        ) : (
          <HashRouter>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<HomePage />} />
                <Route path="play" element={<PlayPage />} />
                <Route path="game/local" element={<LocalGamePage />} />
                <Route path="game/bot" element={<BotGamePage />} />
                <Route path="puzzles" element={<PuzzlesPage />} />
                <Route path="learn" element={<LearnPage />} />
                <Route path="friends" element={<FriendsPage />} />
                <Route path="analysis" element={<AnalysisPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="auth/sign-in" element={<SignInPage />} />
                <Route path="auth/sign-up" element={<SignUpPage />} />
                <Route path="auth/verify-email" element={<VerifyEmailPage />} />
                <Route path="auth/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="auth/reset-password" element={<ResetPasswordPage />} />
                <Route path="auth/callback" element={<AuthCallbackPage />} />
                <Route path="terms" element={<TermsPage />} />
                <Route path="privacy" element={<PrivacyPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </HashRouter>
        )}
      </ToastProvider>
    </ErrorBoundary>
  );
}
