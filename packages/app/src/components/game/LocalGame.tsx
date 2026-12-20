import { useCallback, useState } from "react";
import { Flag, Handshake, RotateCcw, Repeat2, Undo2 } from "lucide-react";
import { isGameOver, type Color } from "@ply64/core";
import { Button, Card, Modal, useToast } from "@ply64/ui";
import { BoardView, type BoardLabels } from "../../board/BoardView";
import { ClockDisplay } from "../../board/ClockDisplay";
import { MoveList } from "../../board/MoveList";
import type { Orientation } from "../../board/options";
import { useLocalGame, type LocalGameSnapshot } from "../../hooks/useLocalGame";
import { useBoardStore } from "../../stores/boardStore";
import { en } from "../../strings/en";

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

function resultMessage(snapshot: LocalGameSnapshot): string | null {
  const outcome = snapshot.outcome;
  if (!outcome) return null;
  const results = en.game.results;
  const winner = outcome.winner;
  switch (outcome.reason) {
    case "checkmate":
      return winner === "w" ? results.checkmateWhite : results.checkmateBlack;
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
      return winner === "w" ? results.resignBlack : results.resignWhite;
    case "timeout":
      return winner === "w" ? results.timeoutBlack : results.timeoutWhite;
  }
}

interface PlayerBarProps {
  color: Color;
  active: boolean;
  running: boolean;
  gameOver: boolean;
  untimed: boolean;
  getClockMs: (color: Color) => number;
}

function PlayerBar({ color, active, running, gameOver, untimed, getClockMs }: PlayerBarProps) {
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-[var(--radius)] border border-border px-3 py-2 ${
        active ? "bg-bg-3" : "bg-bg-1"
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={`inline-block h-3.5 w-3.5 rounded-full border border-border ${
            color === "w" ? "bg-white" : "bg-[#1c1c1b]"
          }`}
        />
        <span className="font-semibold">{color === "w" ? en.game.white : en.game.black}</span>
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

export interface LocalGameProps {
  timeControlId: string;
  onNewGame: () => void;
  onChangeTimeControl: () => void;
}

export function LocalGame({ timeControlId, onNewGame, onChangeTimeControl }: LocalGameProps) {
  const game = useLocalGame(timeControlId);
  const { snapshot } = game;
  const [orientation, setOrientation] = useState<Orientation>("white");
  const [resignOpen, setResignOpen] = useState(false);
  const confirmResign = useBoardStore((state) => state.confirmResign);
  const { toast } = useToast();

  const gameOver = snapshot.outcome !== null || isGameOver(snapshot.status);
  const interactive = !gameOver;
  const running = snapshot.moves.length > 0 && !gameOver;
  const topColor: Color = orientation === "white" ? "b" : "w";
  const bottomColor: Color = orientation === "white" ? "w" : "b";

  const statusText =
    resultMessage(snapshot) ??
    (snapshot.turn === "w" ? en.game.toMoveWhite : en.game.toMoveBlack);

  const handleLowFps = useCallback(() => {
    toast({ message: en.board.lowFpsSuggestion });
  }, [toast]);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="mx-auto flex w-full max-w-[680px] flex-col gap-2">
        <PlayerBar
          color={topColor}
          active={interactive && snapshot.turn === topColor}
          running={running}
          gameOver={gameOver}
          untimed={game.untimed}
          getClockMs={game.getClockMs}
        />
        <BoardView
          fen={snapshot.fen}
          orientation={orientation}
          turn={snapshot.turn}
          interactive={interactive}
          lastMove={snapshot.lastMove ? { from: snapshot.lastMove.from, to: snapshot.lastMove.to } : null}
          checkSquare={snapshot.checkSquare}
          status={snapshot.status}
          legalMovesFor={game.legalMovesFor}
          onMove={(from, to, promotion) => {
            game.play(from, to, promotion);
          }}
          labels={BOARD_LABELS}
          onLowFps={handleLowFps}
        />
        <PlayerBar
          color={bottomColor}
          active={interactive && snapshot.turn === bottomColor}
          running={running}
          gameOver={gameOver}
          untimed={game.untimed}
          getClockMs={game.getClockMs}
        />
      </div>

      <aside className="flex flex-col gap-4">
        <Card className="flex flex-col gap-4">
          <div aria-live="polite">
            <h2 className="text-lg font-bold">{statusText}</h2>
            {snapshot.status === "check" || snapshot.status === "checkmate" ? (
              <p className="mt-1 text-sm font-semibold text-danger">{en.game.check}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" size="sm" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}>
              <Repeat2 size={16} aria-hidden="true" />
              {en.game.flip}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={snapshot.moves.length === 0 || gameOver}
              onClick={game.undo}
            >
              <Undo2 size={16} aria-hidden="true" />
              {en.game.takeback}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={gameOver}
              onClick={game.agreeDraw}
            >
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

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <Button size="sm" onClick={onNewGame}>
              <RotateCcw size={16} aria-hidden="true" />
              {en.game.newGame}
            </Button>
            <Button variant="ghost" size="sm" onClick={onChangeTimeControl}>
              {en.game.changeTimeControl}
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
