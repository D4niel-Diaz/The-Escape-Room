// components/game/Journal.tsx
"use client";
import { CLUES } from "@/game/data";
import { useGame } from "@/game/GameContext";
import { Collapsible } from "./Collapsible";

const TOTAL_CLUES = Object.keys(CLUES).length;

/** The clues panel: a cream sheet of paper pinned next to the room, with a numbered list. */
export function Journal() {
  const { state } = useGame();

  return (
    // lg:h-0 + lg:min-h-full: as tall as the room + inventory column, never taller.
    // Anything that doesn't fit scrolls inside the paper.
    <aside aria-labelledby="clues-title" className="relative flex flex-col lg:h-0 lg:min-h-full">
      {/* Clip holding the paper */}
      <span
        aria-hidden
        className="absolute -top-1.5 left-1/2 z-10 h-4 w-12 -translate-x-1/2 rounded-xs bg-muted shadow-panel ring-1 ring-navy/40"
      />
      <div className="flex min-h-0 flex-1 flex-col rounded-sm bg-cream text-navy shadow-panel ring-1 ring-orange-edge/40">
        <Collapsible
          label="clues"
          toggleClassName="mt-4 mr-4"
          className="flex min-h-0 flex-1 flex-col"
          header={
            <div className="flex items-baseline justify-between gap-3 px-5 pt-5 pb-2">
              <h2 id="clues-title" className="font-display text-xl font-bold">
                Clues
              </h2>
              <span className="text-xs font-semibold text-navy/70">
                {state.clues.length} / {TOTAL_CLUES} found
              </span>
            </div>
          }
        >
          {/* tabIndex: keyboard users can focus the list and scroll it with the arrow keys */}
          <div
            tabIndex={0}
            aria-label="Clues and hints"
            className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-orange"
          >
            <div aria-hidden className="mb-3 h-px bg-navy/20" />
            {state.clues.length === 0 ? (
              <p className="text-sm leading-relaxed text-navy/75">No clues yet. Search the station.</p>
            ) : (
              <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm leading-snug marker:font-bold">
                {state.clues.map((id) => (
                  <li key={id} className="animate-in fade-in slide-in-from-right-1 duration-300">
                    <span className="block text-xs font-bold uppercase tracking-wide text-navy/70">{CLUES[id].title}</span>
                    <span className="font-semibold">{CLUES[id].text}</span>
                  </li>
                ))}
              </ol>
            )}

            {state.revealedHints.length > 0 && (
              <div className="mt-5">
                <h3 className="font-display text-sm font-bold">Hints</h3>
                <div aria-hidden className="my-2 h-px bg-navy/20" />
                <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-snug">
                  {state.revealedHints.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Collapsible>
      </div>
    </aside>
  );
}
