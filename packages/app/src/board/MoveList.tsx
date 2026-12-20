import { useEffect, useRef } from "react";
import type { MoveInfo } from "@ply64/core";
import { en } from "../strings/en";

export interface MoveListProps {
  moves: MoveInfo[];
}

interface MoveRow {
  number: number;
  white?: MoveInfo;
  black?: MoveInfo;
}

export function MoveList({ moves }: MoveListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [moves.length]);

  const rows: MoveRow[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    const white = moves[i];
    const black = moves[i + 1];
    const row: MoveRow = { number: i / 2 + 1 };
    if (white) row.white = white;
    if (black) row.black = black;
    rows.push(row);
  }

  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold text-text-2">{en.game.moveList}</h2>
      <div
        ref={scrollRef}
        role="log"
        aria-label={en.game.moveList}
        className="max-h-64 overflow-y-auto rounded-[var(--radius)] border border-border bg-bg-2 p-2 text-sm"
      >
        {rows.length === 0 ? (
          <p className="px-1 py-2 text-text-2">{en.game.noMoves}</p>
        ) : (
          <ol className="flex flex-col gap-0.5">
            {rows.map((row, index) => {
              const isLast = index === rows.length - 1;
              return (
                <li key={row.number} className="grid grid-cols-[2.25rem_1fr_1fr] gap-1">
                  <span className="text-text-2">{row.number}.</span>
                  <span className={isLast && !row.black ? "font-semibold text-text-1" : "text-text-1"}>
                    {row.white?.san ?? ""}
                  </span>
                  <span className={isLast && row.black ? "font-semibold text-text-1" : "text-text-1"}>
                    {row.black?.san ?? ""}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
