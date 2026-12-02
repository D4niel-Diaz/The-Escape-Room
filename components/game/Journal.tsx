// components/game/Journal.tsx
"use client";
import { CLUES } from "@/game/data";
import { useGame } from "@/game/GameContext";

/** Lists every clue and hint the player has found. */
export function Journal() {
  const { state } = useGame();

  return (
    <section aria-label="Journal" className="space-y-4 rounded-xl border bg-card p-4">
      <div>
        <h2 className="mb-2 text-sm font-semibold">Clues ({state.clues.length})</h2>
        {state.clues.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing yet. Inspect objects in the room.</p>
        ) : (
          <ul className="space-y-2">
            {state.clues.map((id) => (
              <li key={id} className="animate-in fade-in slide-in-from-right-2 rounded-md border p-2 text-sm">
                <p className="font-medium">{CLUES[id].title}</p>
                <p className="font-mono text-xs text-muted-foreground">{CLUES[id].text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {state.revealedHints.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-semibold">Hints</h2>
          <ul className="list-disc space-y-1 pl-4 text-sm text-muted-foreground">
            {state.revealedHints.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
