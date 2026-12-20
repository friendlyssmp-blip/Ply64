import { HashRouter, Route, Routes } from "react-router-dom";
import { ToastProvider } from "@ply64/ui";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AppShell } from "./components/layout/AppShell";
import { useThemeEffect } from "./hooks/useThemeEffect";
import {
  AnalysisPage,
  BotGamePage,
  FriendsPage,
  HomePage,
  LearnPage,
  LocalGamePage,
  NotFoundPage,
  PlayPage,
  ProfilePage,
  PuzzlesPage,
  SettingsPage,
} from "./routes";
import { en } from "./strings/en";

/**
 * Root component used by both the web build and the Electron shell.
 * Hash routing keeps every route working from file:// and from any static host.
 */
export function App() {
  useThemeEffect();

  return (
    <ErrorBoundary>
      <ToastProvider closeLabel={en.common.close}>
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
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider>
    </ErrorBoundary>
  );
}
