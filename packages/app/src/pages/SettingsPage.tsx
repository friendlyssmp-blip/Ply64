import { useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Laptop, Moon, Sun, type LucideIcon } from "lucide-react";
import { Card, Chip, EmptyState, Tabs } from "@ply64/ui";
import { PageHeader } from "../components/PageHeader";
import { AccountPanel } from "../components/account/AccountPanel";
import { PrivacyPanel } from "../components/account/PrivacyPanel";
import { SecurityPanel } from "../components/security/SecurityPanel";
import { Piece } from "../board/pieces";
import {
  ANIMATION_SPEEDS,
  BOARD_THEME_IDS,
  EFFECTS_QUALITIES,
  MOVE_INPUT_MODES,
  PIECE_SET_IDS,
} from "../board/options";
import { findBoardTheme } from "../board/themes";
import { DEFAULT_BOARD_SETTINGS, type BoardSettings } from "../lib/boardSettings";
import type { ThemeMode } from "../lib/theme";
import { getDesktopBridge, type DesktopAppInfo } from "../platform";
import { useBoardStore } from "../stores/boardStore";
import { useThemeStore } from "../stores/themeStore";
import { en } from "../strings/en";

type SectionId =
  | "account"
  | "security"
  | "appearance"
  | "board"
  | "sound"
  | "privacy"
  | "notifications"
  | "desktop";

const BASE_SECTIONS: readonly SectionId[] = [
  "account",
  "security",
  "appearance",
  "board",
  "sound",
  "privacy",
  "notifications",
];

const THEME_OPTIONS: ReadonlyArray<{ mode: ThemeMode; label: string; icon: LucideIcon }> = [
  { mode: "dark", label: en.settings.appearance.dark, icon: Moon },
  { mode: "light", label: en.settings.appearance.light, icon: Sun },
  { mode: "system", label: en.settings.appearance.system, icon: Laptop },
];

const EMPTY_SECTION_TEXT: Record<"notifications", { title: string; description: string }> = {
  notifications: en.settings.notifications,
};

const ALL_SECTIONS: readonly SectionId[] = [
  "account",
  "security",
  "appearance",
  "board",
  "sound",
  "privacy",
  "notifications",
  "desktop",
];

function isSectionId(value: string | null): value is SectionId {
  return value !== null && (ALL_SECTIONS as readonly string[]).includes(value);
}

function OptionRow({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 first:border-t-0 first:pt-0">
      <div className="min-w-[12rem] flex-1">
        <h3 className="text-base font-semibold">{title}</h3>
        {description ? <p className="mt-0.5 text-sm text-text-2">{description}</p> : null}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function ToggleChip({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <Chip selected={on} onClick={onClick}>
      {on ? "On" : "Off"} · {label}
    </Chip>
  );
}

export default function SettingsPage() {
  const bridge = getDesktopBridge();
  const [searchParams, setSearchParams] = useSearchParams();
  const [appInfo, setAppInfo] = useState<DesktopAppInfo | null>(null);
  const requestedTab = searchParams.get("tab");
  const requestedSection: SectionId = isSectionId(requestedTab) ? requestedTab : "appearance";
  const setSection = (id: SectionId) => {
    setSearchParams({ tab: id }, { replace: true });
  };
  const themeMode = useThemeStore((state) => state.mode);
  const setThemeMode = useThemeStore((state) => state.setMode);
  const boardSettings = useBoardStore();
  const setSetting = useBoardStore((state) => state.setSetting);
  const resetSettings = useBoardStore((state) => state.resetSettings);

  const availableSections: readonly SectionId[] = bridge
    ? [...BASE_SECTIONS, "desktop"]
    : BASE_SECTIONS;
  const activeSection = availableSections.includes(requestedSection) ? requestedSection : "appearance";

  useEffect(() => {
    if (activeSection !== "desktop" || !bridge) return;
    let active = true;
    bridge
      .getAppInfo()
      .then((info) => {
        if (active) setAppInfo(info);
      })
      .catch(() => {
        // Version info is optional; the section still renders.
      });
    return () => {
      active = false;
    };
  }, [activeSection, bridge]);

  const tabItems = availableSections.map((id) => ({
    id,
    label: en.settings.sections[id],
  }));

  const boolSetting = (
    key: "showCoordinates" | "autoQueen" | "confirmResign" | "highlightLastMove",
    label: string,
  ) => (
    <Chip
      selected={boardSettings[key]}
      onClick={() => setSetting(key, !boardSettings[key] as BoardSettings[typeof key])}
    >
      {label}: {boardSettings[key] ? "On" : "Off"}
    </Chip>
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={en.pages.settings.title} description={en.pages.settings.subtitle} />

      <Tabs
        tabs={tabItems}
        value={activeSection}
        onChange={(id) => setSection(id as SectionId)}
        ariaLabel={en.settings.sectionsLabel}
      />

      <div role="tabpanel" aria-label={en.settings.sections[activeSection]}>
        {activeSection === "appearance" ? (
          <Card className="flex max-w-xl flex-col gap-4">
            <div>
              <h2 className="text-lg font-bold">{en.settings.appearance.themeLabel}</h2>
              <p className="mt-1 text-sm text-text-2">
                {en.settings.appearance.themeDescription}
              </p>
            </div>
            <div
              role="group"
              aria-label={en.settings.appearance.themeLabel}
              className="flex flex-wrap gap-2"
            >
              {THEME_OPTIONS.map(({ mode, label, icon: Icon }) => (
                <Chip key={mode} selected={themeMode === mode} onClick={() => setThemeMode(mode)}>
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </Chip>
              ))}
            </div>
            <p className="text-sm text-text-2">{en.settings.appearance.systemHint}</p>
          </Card>
        ) : null}

        {activeSection === "board" ? (
          <Card className="flex max-w-3xl flex-col gap-5">
            <div>
              <h2 className="text-lg font-bold">{en.settings.sections.board}</h2>
              <p className="mt-1 text-sm text-text-2">{en.settings.board.description}</p>
            </div>

            <OptionRow title={en.board.themeLabel}>
              <div role="group" aria-label={en.board.themeLabel} className="flex flex-wrap gap-2">
                {BOARD_THEME_IDS.map((id) => {
                  const theme = findBoardTheme(id);
                  return (
                    <Chip
                      key={id}
                      selected={boardSettings.themeId === id}
                      onClick={() => setSetting("themeId", id)}
                    >
                      <span
                        aria-hidden="true"
                        className="inline-block h-5 w-5 overflow-hidden rounded-sm border border-border"
                        style={{
                          background: `linear-gradient(135deg, ${theme.light} 0 50%, ${theme.dark} 50% 100%)`,
                        }}
                      />
                      {en.board.themes[id]}
                    </Chip>
                  );
                })}
              </div>
            </OptionRow>

            <OptionRow title={en.board.pieceSetLabel}>
              <div role="group" aria-label={en.board.pieceSetLabel} className="flex flex-wrap gap-2">
                {PIECE_SET_IDS.map((id) => (
                  <Chip
                    key={id}
                    selected={boardSettings.pieceSetId === id}
                    onClick={() => setSetting("pieceSetId", id)}
                  >
                    <span aria-hidden="true" className="inline-block h-6 w-6">
                      <Piece type="n" color="w" set={id} />
                    </span>
                    {en.board.pieceSets[id]}
                  </Chip>
                ))}
              </div>
            </OptionRow>

            <OptionRow
              title={en.board.coordinatesLabel}
              description={en.board.coordinatesDescription}
            >
              {boolSetting("showCoordinates", en.board.coordinatesLabel)}
            </OptionRow>

            <OptionRow
              title={en.board.highlightLabel}
              description={en.board.highlightDescription}
            >
              {boolSetting("highlightLastMove", en.board.highlightLabel)}
            </OptionRow>

            <OptionRow
              title={en.board.moveInputLabel}
              description={en.board.moveInputDescription}
            >
              <div role="group" aria-label={en.board.moveInputLabel} className="flex flex-wrap gap-2">
                {MOVE_INPUT_MODES.map((mode) => (
                  <Chip
                    key={mode}
                    selected={boardSettings.moveInput === mode}
                    onClick={() => setSetting("moveInput", mode)}
                  >
                    {en.board.moveInput[mode]}
                  </Chip>
                ))}
              </div>
            </OptionRow>

            <OptionRow title={en.board.animationLabel}>
              <div role="group" aria-label={en.board.animationLabel} className="flex flex-wrap gap-2">
                {ANIMATION_SPEEDS.map((speed) => (
                  <Chip
                    key={speed}
                    selected={boardSettings.animationSpeed === speed}
                    onClick={() => setSetting("animationSpeed", speed)}
                  >
                    {en.board.animation[speed]}
                  </Chip>
                ))}
              </div>
            </OptionRow>

            <OptionRow title={en.board.effectsLabel} description={en.board.effectsDescription}>
              <div role="group" aria-label={en.board.effectsLabel} className="flex flex-wrap gap-2">
                {EFFECTS_QUALITIES.map((quality) => (
                  <Chip
                    key={quality}
                    selected={boardSettings.effectsQuality === quality}
                    onClick={() => setSetting("effectsQuality", quality)}
                  >
                    {en.board.effects[quality]}
                  </Chip>
                ))}
              </div>
            </OptionRow>

            <OptionRow
              title={en.board.autoQueenLabel}
              description={en.board.autoQueenDescription}
            >
              {boolSetting("autoQueen", en.board.autoQueenLabel)}
            </OptionRow>

            <OptionRow
              title={en.board.confirmResignLabel}
              description={en.board.confirmResignDescription}
            >
              {boolSetting("confirmResign", en.board.confirmResignLabel)}
            </OptionRow>

            <div className="border-t border-border pt-4">
              <button
                type="button"
                onClick={resetSettings}
                className="cursor-pointer text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Reset board settings to defaults
              </button>
            </div>
          </Card>
        ) : null}

        {activeSection === "sound" ? (
          <Card className="flex max-w-xl flex-col gap-5">
            <div>
              <h2 className="text-lg font-bold">{en.settings.sections.sound}</h2>
              <p className="mt-1 text-sm text-text-2">{en.settings.sound.description}</p>
            </div>
            <ToggleChip
              on={boardSettings.soundEnabled}
              label={en.sound.enabledLabel}
              onClick={() => setSetting("soundEnabled", !boardSettings.soundEnabled)}
            />
            <p className="-mt-2 text-sm text-text-2">{en.sound.enabledDescription}</p>
            <label className="flex flex-col gap-2">
              <span className="flex items-center justify-between text-sm font-semibold">
                <span>{en.sound.volumeLabel}</span>
                <span className="text-text-2">
                  {en.sound.volumeValue(Math.round(boardSettings.soundVolume * 100))}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(boardSettings.soundVolume * 100)}
                onChange={(event) => setSetting("soundVolume", Number(event.target.value) / 100)}
                className="w-full accent-[var(--accent)]"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setSetting("soundEnabled", true);
                setSetting("soundVolume", DEFAULT_BOARD_SETTINGS.soundVolume);
              }}
              className="w-fit cursor-pointer text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Reset sound settings to defaults
            </button>
          </Card>
        ) : null}

        {activeSection === "desktop" ? (
          <Card className="flex max-w-xl flex-col gap-4">
            <EmptyState
              title={en.settings.desktop.title}
              description={en.settings.desktop.description}
              className="py-4"
            />
            {appInfo ? (
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-t border-border pt-4 text-sm">
                <dt className="text-text-2">{en.settings.desktop.versionLabel}</dt>
                <dd className="font-semibold">{appInfo.version}</dd>
                <dt className="text-text-2">{en.settings.desktop.electronLabel}</dt>
                <dd className="font-semibold">{appInfo.electron}</dd>
              </dl>
            ) : null}
          </Card>
        ) : null}

        {activeSection === "account" ? <AccountPanel /> : null}
        {activeSection === "security" ? <SecurityPanel /> : null}
        {activeSection === "privacy" ? <PrivacyPanel /> : null}

        {activeSection === "notifications" ? (
          <Card>
            <EmptyState
              title={EMPTY_SECTION_TEXT.notifications.title}
              description={EMPTY_SECTION_TEXT.notifications.description}
            />
          </Card>
        ) : null}
      </div>
    </div>
  );
}
