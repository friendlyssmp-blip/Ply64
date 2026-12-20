import { useEffect, useState } from "react";
import { Laptop, Moon, Sun, type LucideIcon } from "lucide-react";
import { Card, Chip, EmptyState, Tabs } from "@ply64/ui";
import { PageHeader } from "../components/PageHeader";
import type { ThemeMode } from "../lib/theme";
import { getDesktopBridge, type DesktopAppInfo } from "../platform";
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

const EMPTY_SECTION_TEXT: Record<
  "account" | "security" | "board" | "sound" | "privacy" | "notifications",
  { title: string; description: string }
> = {
  account: en.settings.account,
  security: en.settings.security,
  board: en.settings.board,
  sound: en.settings.sound,
  privacy: en.settings.privacy,
  notifications: en.settings.notifications,
};

export default function SettingsPage() {
  const bridge = getDesktopBridge();
  const [section, setSection] = useState<SectionId>("appearance");
  const [appInfo, setAppInfo] = useState<DesktopAppInfo | null>(null);
  const themeMode = useThemeStore((state) => state.mode);
  const setThemeMode = useThemeStore((state) => state.setMode);

  const availableSections: readonly SectionId[] = bridge
    ? [...BASE_SECTIONS, "desktop"]
    : BASE_SECTIONS;
  const activeSection = availableSections.includes(section) ? section : "appearance";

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
                <Chip
                  key={mode}
                  selected={themeMode === mode}
                  onClick={() => setThemeMode(mode)}
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </Chip>
              ))}
            </div>
            <p className="text-sm text-text-2">{en.settings.appearance.systemHint}</p>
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

        {activeSection !== "appearance" && activeSection !== "desktop" ? (
          <Card>
            <EmptyState
              title={EMPTY_SECTION_TEXT[activeSection].title}
              description={EMPTY_SECTION_TEXT[activeSection].description}
            />
          </Card>
        ) : null}
      </div>
    </div>
  );
}
