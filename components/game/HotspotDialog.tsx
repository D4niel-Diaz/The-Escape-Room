// components/game/HotspotDialog.tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PuzzleRenderer } from "@/components/puzzles/PuzzleRenderer";
import { CLUES, HOTSPOTS_BY_ID, PUZZLES } from "@/game/data";
import { useGame } from "@/game/GameContext";
import type { HotspotId } from "@/game/type";
import { cn } from "@/lib/utils";

interface HotspotDialogProps {
  hotspotId: HotspotId | null;
  onClose: () => void;
}

/** The modal for an object: orange title tab, description, found clue, or its puzzle. */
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
  const wide = puzzle?.kind === "wires" && !solved;
  // Only show clues from this object that the player has actually found.
  const foundClues = (hotspot?.reveals?.clues ?? []).filter((c) => state.clues.includes(c));

  return (
    <Dialog open={hotspot !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className={cn(
          "gap-0 overflow-hidden rounded-lg bg-navy p-0 shadow-panel ring-1 ring-orange/70",
          wide ? "sm:max-w-[min(48rem,calc(100%-2rem))]" : "sm:max-w-md",
          shake && "animate-shake",
        )}
      >
        {hotspot && (
          <>
            {/* Orange title tab, flush with the top-left corner (the close button sits top-right) */}
            <DialogTitle className="angled-tag justify-self-start pr-8 text-sm sm:text-base">
              {puzzle?.title ?? hotspot.name}
            </DialogTitle>

            <div className="flex flex-col gap-4 p-4 sm:p-5">
              <DialogDescription className="leading-relaxed text-ink/85">{hotspot.description}</DialogDescription>

              {foundClues.map((id) => (
                <div key={id} className="rounded-sm bg-cream p-4 text-navy shadow-panel">
                  <p className="text-xs font-bold uppercase tracking-wide text-navy/70">{CLUES[id].title}</p>
                  <p className="mt-1.5 font-semibold leading-snug">{CLUES[id].text}</p>
                </div>
              ))}

              {puzzle &&
                (solved ? (
                  <p className="flex items-start gap-3 rounded-sm bg-success/10 p-3 text-sm leading-relaxed ring-1 ring-success/50">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={3} />
                    <span>
                      <span className="font-bold text-success">Solved.</span> {puzzle.successMessage}
                    </span>
                  </p>
                ) : (
                  <PuzzleRenderer
                    puzzle={puzzle}
                    onSubmit={(answer) => dispatch({ type: "SUBMIT_PUZZLE", puzzleId: puzzle.id, answer })}
                  />
                ))}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
