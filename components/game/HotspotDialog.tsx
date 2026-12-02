// components/game/HotspotDialog.tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PuzzleRenderer } from "@/components/puzzles/PuzzleRenderer";
import { CLUES, HOTSPOTS_BY_ID, PUZZLES } from "@/game/data";
import { useGame } from "@/game/GameContext";
import type { HotspotId } from "@/game/type";
import { cn } from "@/lib/utils";

interface HotspotDialogProps {
  hotspotId: HotspotId | null;
  onClose: () => void;
}

/** Shows an object's description, its clue, or its puzzle. */
export function HotspotDialog({ hotspotId, onClose }: HotspotDialogProps) {
  const { state, dispatch } = useGame();
  const [shake, setShake] = useState(false);
  const lastWrong = useRef(state.wrongAttempts);

  // When wrongAttempts goes up, shake for 0.4 seconds.
  useEffect(() => {
    if (state.wrongAttempts === lastWrong.current) return;
    lastWrong.current = state.wrongAttempts;
    setShake(true);
    const t = setTimeout(() => setShake(false), 400);
    return () => clearTimeout(t); // cleanup if the component closes early
  }, [state.wrongAttempts]);

  const hotspot = hotspotId ? HOTSPOTS_BY_ID[hotspotId] : null;
  const puzzle = hotspot?.puzzleId ? PUZZLES[hotspot.puzzleId] : null;
  const solved = puzzle ? state.solvedPuzzles.includes(puzzle.id) : false;
  // Only show clues from this object that the player has actually found.
  const foundClues = (hotspot?.reveals?.clues ?? []).filter((c) => state.clues.includes(c));

  return (
    <Dialog open={hotspot !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={cn("sm:max-w-md", shake && "animate-shake")}>
        {hotspot && (
          <>
            <DialogHeader>
              <DialogTitle>
                <span aria-hidden className="mr-2">{hotspot.icon}</span>
                {puzzle?.title ?? hotspot.name}
              </DialogTitle>
              <DialogDescription>{hotspot.description}</DialogDescription>
            </DialogHeader>

            {foundClues.map((id) => (
              <div key={id} className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
                <p className="font-medium text-amber-400">{CLUES[id].title}</p>
                <p className="font-mono">{CLUES[id].text}</p>
              </div>
            ))}

            {puzzle &&
              (solved ? (
                <p className="rounded-md bg-emerald-500/10 p-3 text-sm text-emerald-400">
                  ✅ Solved — {puzzle.successMessage}
                </p>
              ) : (
                <PuzzleRenderer
                  puzzle={puzzle}
                  onSubmit={(answer) => dispatch({ type: "SUBMIT_PUZZLE", puzzleId: puzzle.id, answer })}
                />
              ))}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
