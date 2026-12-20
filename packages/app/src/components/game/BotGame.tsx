import { useCallback, useMemo, useState } from "react";
import { Flag, Handshake, Lightbulb, Repeat2, RotateCcw, Undo2, Users } from "lucide-react";
import { isGameOver, type Bot, type Color } from "@ply64/core";
import { Button, Card, Modal, useToast } from "@ply64/ui";
import { BoardView, type BoardLabels } from "../../board/BoardView";
import { ClockDisplay } from "../../board/ClockDisplay";
import { MoveList } from "../../board/MoveList";
import type { Orientation } from "../../board/options";
import { useBotGame, type BotTimeOdds } from "../../hooks/useBotGame";
import type { GameOutcome } from "../../hooks/useLocalGame";
import { useBoardStore } from "../../stores/boardStore";
import { en } from "../../strings/en";
import { BotAvatar } from "./BotAvatar";

const BOARD_LABELS: BoardLabels = {
  board: en.board.label,
  promotionTitle: en.board.promotion.title,
  promotion: {
    q: en.board.promotion.queen,
    r: en.board.promotion.rook,
    b: en.board.promotion.bishop,
    n: en.board.promotion.knight,
  },
};

function resultMessage(outcome: GameOutcome, humanColor: Color, botName: string): string {
  const results = en.game.results;
  const botResults = en.bots.result;
  const humanWon = outcome.winner === humanColor;
  switch (outcome.reason) {
    case "checkmate":
      return humanWon ? botResults.checkmateWin : botResults.checkmateLose(botName);
    case "stalemate":
      return results.stalemate;
    case "threefold":
      return results.threefold;
    case "fifty-move":
      return results.fiftyMove;
    case "insufficient":
      return results.insufficient;
    case "agreed-draw":
      return results.agreedDraw;
    case "resign":
      return botResults.resigned(botName);
    case "timeout":
      return humanWon ? botResults.timeoutBot(botName) : botResults.timeoutYou(botName);
  }
}

interface PlayerBarProps {
  color: Color;
  label: string;
  sublabel: string;
  bot?: Bot;
  active: boolean;
  running: boolean;
  gameOver: boolean;
  untimed: boolean;
  thinking?: boolean;
  getClockMs: (color: Color) => number;
}

function PlayerBar({
  color,
  label,
  sublabel,
  bot,
  active,
  running,
  gameOver,
  untimed,
  thinking = false,
  getClockMs,
}: PlayerBarProps) {
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-[var(--radius)] border border-border px-3 py-2 ${
        active ? "bg-bg-3" : "bg-bg-1"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        {bot ? (
          <BotAvatar id={bot.avatar} size={38} className="shrink-0 rounded-full" />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-bg-2 text-[11px] font-bold text-text-2"
          >
            {en.bots.you}
          </span>
        )}
        <span className="flex min-w-0 flex-col">
          <span className="flex items-center gap-1.5 truncate font-semibold">
            <span
              aria-hidden="true"
              className={`inline-block h-3 w-3 shrink-0 rounded-full border border-border ${
                color === "w" ? "bg-white" : "bg-[#1c1c1b]"
              }`}
            />
            {label}
          </span>
          <span className="truncate text-xs text-text-3">{sublabel}</span>
        </span>
        {thinking ? (
          <span className="ml-1 shrink-0 text-xs text-text-3" aria-live="polite">
            {en.bots.thinking}
          </span>
        ) : null}
      </div>
      <ClockDisplay
        color={color}
        getClockMs={getClockMs}
        active={active}
        running={running}
        untimed={untimed}
        gameOver={gameOver}
      />
    </div>
  );
}

export interface BotGameProps {
  bot: Bot;
  timeControlId: string;
  humanColor: Color;
  timeOdds: BotTimeOdds;
  allowTakebacks: boolean;
  hints: boolean;
  chat: boolean;
  onNewGame: () => void;
  onChangeBot: () => void;
}

export function BotGame({
  bot,
  timeControlId,
  humanColor,
  timeOdds,
  allowTakebacks,
  hints,
  chat,
  onNewGame,
  onChangeBot,
}: BotGameProps) {
  const options = useMemo(
    () => ({ bot, timeControlId, humanColor, timeOdds, allowTakebacks, hints, chat }),
    [allowTakebacks, bot, chat, hints, humanColor, timeControlId, timeOdds],
  );
  const game = useBotGame(options);
  const { snapshot } = game;
  const [orientation, setOrientation] = useState<Orientation>(
    humanColor === "w" ? "white" : "black",
  );
  const [resignOpen, setResignOpen] = useState(false);
  const confirmResign = useBoardStore((state) => state.confirmResign);
  const { toast } = useToast();

  const gameOver = snapshot.outcome !== null || isGameOver(snapshot.status);
  const humanTurn = !gameOver && snapshot.turn === humanColor;
  const running = snapshot.moves.length > 0 && !gameOver;
  const topColor: Color = orientation === "white" ? "b" : "w";
  const bottomColor: Color = orientation === "white" ? "w" : "b";
  const thinking = game.thinking && snapshot.turn === game.botColor && !gameOver;
  const botSublabel = en.bots.botProfile(bot.rating);
  const humanSublabel = en.bots.practiceRating + ": " + String(game.practice.rating);

  const statusText = snapshot.outcome
    ? resultMessage(snapshot.outcome, humanColor, bot.name)
    : humanTurn
      ? en.bots.yourMove
      : en.bots.thinking;

  const handleLowFps = useCallback(() => {
    toast({ message: en.board.lowFpsSuggestion });
  }, [toast]);

  const handleDraw = () => {
    const accepted = game.offerDraw();
    toast({ message: accepted ? en.bots.drawAccepted : en.bots.drawDeclined });
  };

  const renderBar = (color: Color) => {
    const isBot = color === game.botColor;
    return (
      <PlayerBar
        color={color}
        label={isBot ? bot.name : en.bots.you}
        sublabel={isBot ? botSublabel : humanSublabel}
        {...(isBot ? { bot } : {})}
        active={!gameOver && snapshot.turn === color}
        running={running}
        gameOver={gameOver}
        untimed={game.untimed}
        thinking={isBot && thinking}
        getClockMs={game.getClockMs}
      />
    );
  };

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="mx-auto flex w-full max-w-[680px] flex-col gap-2">
        {renderBar(topColor)}
        <BoardView
          fen={snapshot.fen}
          orientation={orientation}
          turn={snapshot.turn}
          interactive={humanTurn}
          lastMove={
            snapshot.lastMove ? { from: snapshot.lastMove.from, to: snapshot.lastMove.to } : null
          }
          checkSquare={snapshot.checkSquare}
          status={snapshot.status}
          legalMovesFor={game.legalMovesFor}
          onMove={(from, to, promotion) => {
            game.play(from, to, promotion);
          }}
          labels={BOARD_LABELS}
          onLowFps={handleLowFps}
          extraArrows={game.hint ? [game.hint] : undefined}
        />
        {renderBar(bottomColor)}
      </div>

      <aside className="flex flex-col gap-4">
        <Card className="flex flex-col gap-4">
          <div aria-live="polite">
            <h2 className="text-lg font-bold">{statusText}</h2>
            {snapshot.status === "check" && !gameOver ? (
              <p className="mt-1 text-sm font-semibold text-danger">{en.game.check}</p>
            ) : null}
            {chat && game.chatLine ? (
              <p className="mt-2 text-sm text-text-2">
                <span className="font-semibold text-text-1">{en.bots.chatPrefix(bot.name)}</span>{" "}
                {game.chatLine}
              </p>
            ) : null}
            {game.engineStatus === "failed" ? (
              <p role="status" className="mt-2 text-sm text-warning">
                {en.bots.engineFallback}
              </p>
            ) : null}
          </div>

          {game.hintsEnabled ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={!humanTurn}
              onClick={() => game.requestHint()}
            >
              <Lightbulb size={16} aria-hidden="true" />
              {en.bots.hint}
            </Button>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}
            >
              <Repeat2 size={16} aria-hidden="true" />
              {en.game.flip}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!game.canTakeback || snapshot.moves.length < 2 || gameOver}
              onClick={game.undo}
            >
              <Undo2 size={16} aria-hidden="true" />
              {en.game.takeback}
            </Button>
            <Button variant="secondary" size="sm" disabled={gameOver} onClick={handleDraw}>
              <Handshake size={16} aria-hidden="true" />
              {en.game.draw}
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={gameOver}
              onClick={() => {
                if (confirmResign) setResignOpen(true);
                else game.resign();
              }}
            >
              <Flag size={16} aria-hidden="true" />
              {en.game.resign}
            </Button>
          </div>

          <div className="flex flex-col gap-1 border-t border-border pt-4 text-sm text-text-2">
            <p>
              {en.bots.practiceRating}:{" "}
              <span className="font-semibold text-text-1">{game.practice.rating}</span>
              {game.practiceDelta !== null ? (
                <span className="font-semibold text-accent">
                  {" "}
                  ({en.bots.practiceDelta(game.practiceDelta)})
                </span>
              ) : null}
            </p>
            <p className="text-xs text-text-3">{en.bots.practiceNote}</p>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <Button size="sm" onClick={onNewGame}>
              <RotateCcw size={16} aria-hidden="true" />
              {en.game.newGame}
            </Button>
            <Button variant="ghost" size="sm" onClick={onChangeBot}>
              <Users size={16} aria-hidden="true" />
              {en.bots.changeBot}
            </Button>
          </div>
        </Card>

        <Card>
          <MoveList moves={snapshot.moves} />
        </Card>
      </aside>

      <Modal
        open={resignOpen}
        onClose={() => setResignOpen(false)}
        title={en.game.resignConfirmTitle}
        closeLabel={en.common.close}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setResignOpen(false)}>
              {en.game.cancel}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setResignOpen(false);
                game.resign();
              }}
            >
              {en.game.resignConfirmAction}
            </Button>
          </>
        }
      >
        <p>{en.game.resignConfirmBody}</p>
      </Modal>
    </div>
  );
}
