// components/game/Journal.tsx
"use client";
import { Lightbulb } from "lucide-react";
import { CLUES } from "@/game/data";
import { useGame } from "@/game/GameContext";
import { MemoCard } from "./MemoCard";

const TOTAL_CLUES = Object.keys(CLUES).length;

/** Lists every clue and hint the player has found. */
export function Journal() {
  const { state } = useGame();

  return (
    // md:h-0 + md:min-h-full: the board is exactly as tall as the room + inventory column,
    // so it never grows past them. Anything that doesn't fit scrolls inside the board.
    <aside aria-labelledby="journal-title" className="surface-card flex flex-col overflow-hidden md:h-0 md:min-h-full">
      {/* Header stays visible while the clues scroll */}
      <div className="flex items-center justify-between gap-3 p-5 pb-3">
        <h2 id="journal-title" className="font-display text-lg font-semibold">
          Clue board
        </h2>
        <span className="tag rounded-full bg-night-950/60 px-2.5 py-1.5 text-lamp ring-1 ring-night-700">
          {state.clues.length} / {TOTAL_CLUES} pinned
        </span>
      </div>

      {/* tabIndex: keyboard users can focus the list and scroll it with the arrow keys */}
      <div
        tabIndex={0}
        aria-label="Pinned clues and hints"
        className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 pt-3 pb-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lamp"
      >
        <div>
          {state.clues.length === 0 ? (
            <p className="mt-4 rounded-tile border-2 border-dashed border-night-700 px-4 py-6 text-center text-sm leading-relaxed text-night-300">
              No clues pinned yet. Search the station.
            </p>
          ) : (
            <ul className="mt-2 flex flex-col gap-5">
              {state.clues.map((id, i) => (
                <li key={id} className="animate-in fade-in slide-in-from-right-2 duration-300">
                  <MemoCard clue={CLUES[id]} tilt={i % 2 === 0 ? -1 : 1} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {state.revealedHints.length > 0 && (
          <div>
            <h3 className="tag flex items-center gap-2 text-night-300">
              <Lightbulb aria-hidden className="size-4 text-lamp" />
              Radio hints
            </h3>
            <ul className="mt-3 flex flex-col gap-2">
              {state.revealedHints.map((h) => (
                <li key={h} className="rounded-tile bg-night-800 p-3 text-sm leading-relaxed ring-1 ring-night-700">
                  {h}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
}
