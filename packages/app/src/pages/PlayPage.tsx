import { useState } from "react";
import { useSearchParams } from "react-router-dom";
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
    </div>
  );
}
