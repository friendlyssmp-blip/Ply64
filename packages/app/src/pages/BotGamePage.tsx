import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { findBot } from "@ply64/core";
import { PageHeader } from "../components/PageHeader";
import { BotGame } from "../components/game/BotGame";
import { BotSetup, type BotSetupChoice } from "../components/game/BotSetup";
import {
  DEFAULT_TIME_CONTROL_ID,
  findTimeControl,
} from "../data/timeControls";
import type { BotTimeOdds } from "../hooks/useBotGame";
import { en } from "../strings/en";

interface ActiveGame {
  botId: string;
  timeControlId: string;
  humanColor: "w" | "b";
  timeOdds: BotTimeOdds;
  allowTakebacks: boolean;
  hints: boolean;
  chat: boolean;
}

function parseColor(value: string | null): "w" | "b" {
  return value === "b" ? "b" : "w";
}

function parseOdds(value: string | null): BotTimeOdds {
  return value === "human" || value === "bot" ? value : "none";
}

function parseFlag(value: string | null, fallback: boolean): boolean {
  if (value === "1" || value === "true") return true;
  if (value === "0" || value === "false") return false;
  return fallback;
}

function initialGame(params: URLSearchParams): ActiveGame | null {
  const bot = findBot(params.get("bot"));
  const control = findTimeControl(params.get("tc"));
  if (!bot || !control) return null;
  return {
    botId: bot.id,
    timeControlId: control.id,
    humanColor: parseColor(params.get("color")),
    timeOdds: parseOdds(params.get("odds")),
    allowTakebacks: parseFlag(params.get("takebacks"), true),
    hints: parseFlag(params.get("hints"), false),
    chat: parseFlag(params.get("chat"), true),
  };
}

export default function BotGamePage() {
  const [searchParams] = useSearchParams();
  const [controlId, setControlId] = useState<string>(
    findTimeControl(searchParams.get("tc"))?.id ?? DEFAULT_TIME_CONTROL_ID,
  );
  const [active, setActive] = useState<ActiveGame | null>(() => initialGame(searchParams));
  const [gameId, setGameId] = useState(0);

  const start = (choice: BotSetupChoice) => {
    setActive({
      botId: choice.botId,
      timeControlId: controlId,
      humanColor: choice.humanColor,
      timeOdds: choice.timeOdds,
      allowTakebacks: choice.allowTakebacks,
      hints: choice.hints,
      chat: choice.chat,
    });
    setGameId((id) => id + 1);
  };

  const bot = active ? findBot(active.botId) : undefined;
  const controlLabel = active ? (findTimeControl(active.timeControlId)?.label ?? "") : "";

  if (!active || !bot) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={en.pages.bots.title} description={en.pages.bots.subtitle} />
        <BotSetup timeControlId={controlId} onTimeControlChange={setControlId} onStart={start} />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <PageHeader title={en.pages.bots.title} description={`${bot.name} · ${controlLabel}`} />
      <BotGame
        key={gameId}
        bot={bot}
        timeControlId={active.timeControlId}
        humanColor={active.humanColor}
        timeOdds={active.timeOdds}
        allowTakebacks={active.allowTakebacks}
        hints={active.hints}
        chat={active.chat}
        onNewGame={() => setGameId((id) => id + 1)}
        onChangeBot={() => setActive(null)}
      />
    </div>
  );
}
