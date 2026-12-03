// components/game/HotspotDialog.tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PuzzleRenderer } from "@/components/puzzles/PuzzleRenderer";
import { CLUES, HOTSPOTS_BY_ID, PUZZLES } from "@/game/data";
import { useGame } from "@/game/GameContext";
import type { HotspotId } from "@/game/type";
import { cn } from "@/lib/utils";
import { ObjectArt } from "./illustrations";
import { MemoCard } from "./MemoCard";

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
      <DialogContent className={cn("gap-5 rounded-card p-5 ring-night-700 sm:max-w-md", shake && "animate-shake")}>
        {hotspot && (
          <>
            <DialogHeader className="flex-row items-center gap-4 pr-8">
              <span className="flex size-16 shrink-0 items-center justify-center rounded-tile bg-night-800 p-2 ring-1 ring-night-700">
                <ObjectArt
                  id={hotspot.id}
                  powerOn={state.flags.includes("power-on")}
                  solved={solved}
                  used={state.usedOn.includes(hotspot.id)}
                />
              </span>
              <div className="flex flex-col gap-1.5">
                <DialogTitle className="font-display text-xl font-semibold leading-tight">
                  {puzzle?.title ?? hotspot.name}
                </DialogTitle>
                <DialogDescription className="leading-relaxed text-night-300">{hotspot.description}</DialogDescription>
              </div>
            </DialogHeader>

            {foundClues.map((id) => (
              <MemoCard key={id} clue={CLUES[id]} tilt={-1} className="mx-1 mt-2" />
            ))}

            {puzzle &&
              (solved ? (
                <p className="flex items-start gap-2 rounded-tile bg-leaf/15 p-3 text-sm leading-relaxed ring-1 ring-leaf/40">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-leaf" />
                  <span>
                    <span className="font-semibold text-leaf">Solved.</span> {puzzle.successMessage}
                  </span>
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
