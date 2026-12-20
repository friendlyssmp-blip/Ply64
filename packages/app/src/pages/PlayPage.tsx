import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Bot, Users } from "lucide-react";
import { Button, Card, Chip, EmptyState, Tabs, useToast } from "@ply64/ui";
import { PageHeader } from "../components/PageHeader";
import {
  DEFAULT_TIME_CONTROL_ID,
  findTimeControl,
  TIME_CONTROL_GROUPS,
  TIME_CONTROLS,
} from "../data/timeControls";
import { en } from "../strings/en";

type PlayTab = "online" | "bots" | "friend";

const TABS = [
  { id: "online", label: en.play.tabs.online },
  { id: "bots", label: en.play.tabs.bots },
  { id: "friend", label: en.play.tabs.friend },
] as const;

export default function PlayPage() {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [tab, setTab] = useState<PlayTab>("online");
  const [controlId, setControlId] = useState<string>(
    findTimeControl(searchParams.get("tc"))?.id ?? DEFAULT_TIME_CONTROL_ID,
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={en.pages.play.title} description={en.pages.play.subtitle} />

      <Tabs
        tabs={TABS}
        value={tab}
        onChange={(id) => setTab(id as PlayTab)}
        ariaLabel={en.play.tabsLabel}
      />

      {tab === "online" ? (
        <div role="tabpanel" aria-label={en.play.tabs.online} className="flex flex-col gap-5">
          <Card className="flex flex-col gap-5">
            {TIME_CONTROL_GROUPS.map((group) => (
              <div
                key={group}
                role="group"
                aria-label={en.play.groups[group]}
                className="flex flex-col gap-2"
              >
                <h2 className="text-sm font-semibold text-text-2">{en.play.groups[group]}</h2>
                <div className="flex flex-wrap gap-2">
                  {TIME_CONTROLS.filter((control) => control.group === group).map((control) => (
                    <Chip
                      key={control.id}
                      selected={controlId === control.id}
                      onClick={() => setControlId(control.id)}
                    >
                      {control.label}
                    </Chip>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex flex-col gap-2 border-t border-border pt-5">
              <div>
                <Button size="lg" onClick={() => toast({ message: en.toasts.onlineNotReady })}>
                  {en.play.findMatch}
                </Button>
              </div>
              <p className="text-sm text-text-2">{en.play.onlineNote}</p>
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "bots" ? (
        <div role="tabpanel" aria-label={en.play.tabs.bots}>
          <Card>
            <EmptyState
              icon={Bot}
              title={en.play.botsTitle}
              description={en.play.botsDescription}
            />
          </Card>
        </div>
      ) : null}

      {tab === "friend" ? (
        <div role="tabpanel" aria-label={en.play.tabs.friend}>
          <Card>
            <EmptyState
              icon={Users}
              title={en.play.friendTitle}
              description={en.play.friendDescription}
            />
          </Card>
        </div>
      ) : null}

      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold">{en.play.localTitle}</h2>
          <p className="mt-1 text-sm text-text-2">{en.play.localDescription}</p>
        </div>
        <Link
          to={`/game/local?tc=${encodeURIComponent(controlId)}`}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-[var(--radius)] bg-bg-3 px-5 font-semibold text-text-1 transition-colors duration-[var(--duration-fast)] hover:bg-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {en.play.localAction}
        </Link>
      </Card>
    </div>
  );
}
