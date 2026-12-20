import { lazy } from "react";
import { en } from "./strings/en";

export const HomePage = lazy(() => import("./pages/HomePage"));
export const PlayPage = lazy(() => import("./pages/PlayPage"));
export const LocalGamePage = lazy(() => import("./pages/LocalGamePage"));
export const BotGamePage = lazy(() => import("./pages/BotGamePage"));
export const PuzzlesPage = lazy(() => import("./pages/PuzzlesPage"));
export const LearnPage = lazy(() => import("./pages/LearnPage"));
export const FriendsPage = lazy(() => import("./pages/FriendsPage"));
export const AnalysisPage = lazy(() => import("./pages/AnalysisPage"));
export const ProfilePage = lazy(() => import("./pages/ProfilePage"));
export const SettingsPage = lazy(() => import("./pages/SettingsPage"));
export const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

/** Document title for each route path. */
export const PAGE_TITLES: Record<string, string> = {
  "/": en.pages.home.title,
  "/play": en.pages.play.title,
  "/game/local": en.pages.local.title,
  "/game/bot": en.pages.bots.title,
  "/puzzles": en.pages.puzzles.title,
  "/learn": en.pages.learn.title,
  "/friends": en.pages.friends.title,
  "/analysis": en.pages.analysis.title,
  "/profile": en.pages.profile.title,
  "/settings": en.pages.settings.title,
  "/404": en.pages.notFound.title,
};
