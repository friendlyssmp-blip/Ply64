import { useState } from "react";
import { BOTS, BOT_LEVELS, type BotLevel } from "@ply64/core";
import { Button, Card, Chip } from "@ply64/ui";
import {
  TIME_CONTROL_GROUPS,
  TIME_CONTROLS,
  findTimeControl,
} from "../../data/timeControls";
import type { BotTimeOdds } from "../../hooks/useBotGame";
import { en } from "../../strings/en";
import { BotAvatar } from "./BotAvatar";

export interface BotSetupChoice {
  botId: string;
  humanColor: "w" | "b";
  timeOdds: BotTimeOdds;
  allowTakebacks: boolean;
  hints: boolean;
  chat: boolean;
}

export interface BotSetupProps {
  timeControlId: string;
  onTimeControlChange: (id: string) => void;
  onStart: (choice: BotSetupChoice) => void;
}

function resolveColor(color: "w" | "b" | "random"): "w" | "b" {
  if (color !== "random") return color;
  return Math.random() < 0.5 ? "w" : "b";
}

function ToggleChip({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <Chip selected={on} onClick={onClick}>
      {label}: {on ? en.bots.on : en.bots.off}
    </Chip>
  );
}

export function BotSetup({ timeControlId, onTimeControlChange, onStart }: BotSetupProps) {
  const [level, setLevel] = useState<BotLevel>(1);
  const [botId, setBotId] = useState<string>(BOTS[0]?.id ?? "");
  const [color, setColor] = useState<"w" | "b" | "random">("w");
  const [odds, setOdds] = useState<BotTimeOdds>("none");
  const [takebacks, setTakebacks] = useState(true);
  const [hints, setHints] = useState(false);
  const [chat, setChat] = useState(true);

  const levelInfo = BOT_LEVELS.find((info) => info.level === level) ?? BOT_LEVELS[0]!;
  const levelBots = BOTS.filter((bot) => bot.level === level);
  const selectedBot = BOTS.find((bot) => bot.id === botId) ?? levelBots[0] ?? BOTS[0]!;
  const selectedControl = findTimeControl(timeControlId);

  const chooseLevel = (next: BotLevel) => {
    setLevel(next);
    const first = BOTS.find((bot) => bot.level === next);
    if (first) setBotId(first.id);
  };

  const start = () => {
    const humanColor = resolveColor(color);
    onStart({
      botId: selectedBot.id,
      humanColor,
      timeOdds: odds,
      allowTakebacks: takebacks,
      hints,
      chat,
    });
  };

  return (
    <Card className="flex max-w-4xl flex-col gap-5">
      <div>
        <h2 className="text-lg font-bold">{en.bots.chooseTitle}</h2>
        <p className="mt-1 text-sm text-text-2">{en.bots.chooseDescription}</p>
      </div>

      <div role="group" aria-label={en.bots.levelsLabel} className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {BOT_LEVELS.map((info) => (
            <Chip
              key={info.level}
              selected={level === info.level}
              onClick={() => chooseLevel(info.level)}
            >
              {en.bots.levelName(info.level, info.name)}
            </Chip>
          ))}
        </div>
        <p className="text-sm text-text-2">
          {levelInfo.description} {en.bots.ratingRange(levelInfo.ratingMin, levelInfo.ratingMax)}.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label={en.bots.chooseTitle}
        className="grid gap-3 sm:grid-cols-2"
      >
        {levelBots.map((bot) => {
          const selected = bot.id === selectedBot.id;
          return (
            <button
              key={bot.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setBotId(bot.id)}
              className={`flex cursor-pointer items-start gap-3 rounded-[var(--radius)] border p-3 text-left transition-colors duration-[var(--duration-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                selected
                  ? "border-accent bg-bg-2"
                  : "border-border bg-bg-2/60 hover:border-text-3 hover:bg-bg-2"
              }`}
            >
              <BotAvatar id={bot.avatar} size={56} className="shrink-0 rounded-full" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold text-text-1">{bot.name}</span>
                  <span className="text-xs font-semibold text-text-3">
                    {en.bots.approxRating(bot.rating)}
                  </span>
                </span>
                <span className="text-sm text-text-2">{bot.tagline}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 border-t border-border pt-5">
        <h3 className="text-base font-semibold">{en.bots.optionsTitle}</h3>

        <div role="group" aria-label={en.bots.playAs} className="flex flex-wrap items-center gap-2">
          <span className="w-28 text-sm text-text-2">{en.bots.playAs}</span>
          <Chip selected={color === "w"} onClick={() => setColor("w")}>
            {en.bots.white}
          </Chip>
          <Chip selected={color === "b"} onClick={() => setColor("b")}>
            {en.bots.black}
          </Chip>
          <Chip selected={color === "random"} onClick={() => setColor("random")}>
            {en.bots.random}
          </Chip>
        </div>

        <div
          role="group"
          aria-label={en.bots.timeControlLabel}
          className="flex flex-col gap-2"
        >
          <span className="text-sm text-text-2">{en.bots.timeControlLabel}</span>
          {TIME_CONTROL_GROUPS.map((group) => (
            <div
              key={group}
              role="group"
              aria-label={en.play.groups[group]}
              className="flex flex-wrap items-center gap-2"
            >
              <span className="w-14 text-xs font-semibold text-text-3">
                {en.play.groups[group]}
              </span>
              {TIME_CONTROLS.filter((control) => control.group === group).map((control) => (
                <Chip
                  key={control.id}
                  selected={timeControlId === control.id}
                  onClick={() => onTimeControlChange(control.id)}
                >
                  {control.label}
                </Chip>
              ))}
            </div>
          ))}
        </div>

        <div role="group" aria-label={en.bots.timeOddsLabel} className="flex flex-wrap items-center gap-2">
          <span className="w-28 text-sm text-text-2">{en.bots.timeOddsLabel}</span>
          <Chip selected={odds === "none"} onClick={() => setOdds("none")}>
            {en.bots.odds.none}
          </Chip>
          <Chip selected={odds === "human"} onClick={() => setOdds("human")}>
            {en.bots.odds.human}
          </Chip>
          <Chip selected={odds === "bot"} onClick={() => setOdds("bot")}>
            {en.bots.odds.bot}
          </Chip>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ToggleChip on={takebacks} label={en.bots.takebacks} onClick={() => setTakebacks((v) => !v)} />
          <ToggleChip on={hints} label={en.bots.hints} onClick={() => setHints((v) => !v)} />
          <ToggleChip on={chat} label={en.bots.chat} onClick={() => setChat((v) => !v)} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-5">
        <Button size="lg" onClick={start}>
          {en.bots.start}
        </Button>
        <p className="text-sm text-text-2">
          {selectedBot.name} · {selectedControl?.label ?? ""}
        </p>
      </div>
    </Card>
  );
}
