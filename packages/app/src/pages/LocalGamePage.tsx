import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button, Card, Chip } from "@ply64/ui";
import { PageHeader } from "../components/PageHeader";
import { LocalGame } from "../components/game/LocalGame";
import {
  DEFAULT_TIME_CONTROL_ID,
  findTimeControl,
  TIME_CONTROL_GROUPS,
  TIME_CONTROLS,
} from "../data/timeControls";
import { en } from "../strings/en";

export default function LocalGamePage() {
  const [searchParams] = useSearchParams();
  const [phase, setPhase] = useState<"setup" | "playing">("setup");
  const [controlId, setControlId] = useState<string>(
    findTimeControl(searchParams.get("tc"))?.id ?? DEFAULT_TIME_CONTROL_ID,
  );
  const [gameId, setGameId] = useState(0);
  const controlLabel = findTimeControl(controlId)?.label ?? "";

  if (phase === "setup") {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={en.pages.local.title} description={en.pages.local.subtitle} />
        <Card className="flex max-w-2xl flex-col gap-5">
          <div>
            <h2 className="text-lg font-bold">{en.game.setupTitle}</h2>
            <p className="mt-1 text-sm text-text-2">{en.game.setupDescription}</p>
          </div>
          {TIME_CONTROL_GROUPS.map((group) => (
            <div
              key={group}
              role="group"
              aria-label={en.play.groups[group]}
              className="flex flex-col gap-2"
            >
              <h3 className="text-sm font-semibold text-text-2">{en.play.groups[group]}</h3>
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
          <div className="border-t border-border pt-5">
            <Button
              size="lg"
              onClick={() => {
                setGameId((id) => id + 1);
                setPhase("playing");
              }}
            >
              {en.game.start}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <PageHeader title={en.pages.local.title} description={controlLabel} />
      <LocalGame
        key={gameId}
        timeControlId={controlId}
        onNewGame={() => setGameId((id) => id + 1)}
        onChangeTimeControl={() => setPhase("setup")}
      />
    </div>
  );
}
