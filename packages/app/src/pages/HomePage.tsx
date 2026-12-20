import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, Chip } from "@ply64/ui";
import { PageHeader } from "../components/PageHeader";
import {
  DEFAULT_TIME_CONTROL_ID,
  findTimeControl,
  HOME_TIME_CONTROL_IDS,
  type TimeControl,
} from "../data/timeControls";
import { en } from "../strings/en";

const QUICK_CONTROLS = HOME_TIME_CONTROL_IDS.map((id) => findTimeControl(id)).filter(
  (control): control is TimeControl => Boolean(control),
);

export default function HomePage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string>(DEFAULT_TIME_CONTROL_ID);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={en.pages.home.title} description={en.pages.home.subtitle} />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex flex-col gap-5 lg:col-span-2">
          <div>
            <h2 className="text-[28px] leading-tight font-bold">{en.home.playCard.title}</h2>
            <p className="mt-1 text-sm text-text-2">{en.home.playCard.description}</p>
          </div>
          <div
            role="group"
            aria-label={en.home.playCard.timeControlLabel}
            className="flex flex-wrap gap-2"
          >
            {QUICK_CONTROLS.map((control) => (
              <Chip
                key={control.id}
                selected={selected === control.id}
                onClick={() => setSelected(control.id)}
              >
                {en.play.groups[control.group]} {control.label}
              </Chip>
            ))}
          </div>
          <div>
            <Button
              size="lg"
              onClick={() => navigate(`/play?tc=${encodeURIComponent(selected)}`)}
            >
              {en.home.playCard.action}
            </Button>
          </div>
        </Card>

        <Card className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-text-2">{en.home.streak.title}</h2>
          <p className="text-[28px] leading-tight font-bold">{en.home.streak.value}</p>
          <p className="text-sm text-text-2">{en.home.streak.description}</p>
        </Card>

        <Card className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">{en.home.dailyPuzzle.title}</h2>
          <p className="text-sm text-text-2">{en.home.dailyPuzzle.description}</p>
          <p className="text-sm text-text-2">{en.home.dailyPuzzle.empty}</p>
        </Card>

        <Card className="flex flex-col gap-3 lg:col-span-2">
          <h2 className="text-lg font-bold">{en.home.friendsOnline.title}</h2>
          <p className="text-sm text-text-2">{en.home.friendsOnline.empty}</p>
          <div>
            <Button variant="secondary" onClick={() => navigate("/friends")}>
              {en.home.friendsOnline.action}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
