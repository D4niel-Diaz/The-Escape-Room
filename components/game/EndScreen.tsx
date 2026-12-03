// components/game/EndScreen.tsx
"use client";
import { RotateCcw } from "lucide-react";
import { ArtImage } from "@/components/ArtImage";
import { ART } from "@/game/art";
import { useGame } from "@/game/GameContext";
import { formatTime } from "@/game/rules";
import { cn } from "@/lib/utils";

/** Full-screen success / failure screen over the game. */
export function EndScreen() {
  const { state, dispatch } = useGame();
  const won = state.status === "won";
  const again = () => dispatch({ type: "RESTART" });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="end-title"
      aria-describedby="end-text"
      className="screen-enter fixed inset-0 z-50 overflow-hidden bg-navy text-ink"
    >
      <ArtImage art={won ? ART.success : ART.failure} priority imgClassName={won ? "object-[30%_center]" : undefined} />
      {/* Text sits on a dark gradient: right side on success (character on the left), centre on failure */}
      <div aria-hidden className={cn("absolute inset-0", won ? "scrim-right max-md:scrim-bottom" : "bg-navy/55")} />

      <div
        className={cn(
          "relative mx-auto flex h-full max-w-6xl flex-col justify-end px-6 pb-12 sm:justify-center sm:pb-0",
          won ? "items-center text-center md:items-end md:text-right" : "items-center text-center",
        )}
      >
        <div className="max-w-md">
          {won ? (
            <>
              <h2 id="end-title" className="font-display text-[clamp(2.25rem,6vw,3.75rem)] font-black uppercase italic leading-none drop-shadow-[0_3px_0_var(--color-navy)]">
                Escape success!
              </h2>
              <dl id="end-text" className="mt-6 space-y-1 text-xl font-semibold sm:text-2xl">
                <div>
                  <dt className="inline">Time remaining: </dt>
                  <dd className="inline font-display tabular-nums text-orange">{formatTime(state.timeLeft)}</dd>
                </div>
                <div>
                  <dt className="inline">Hints used: </dt>
                  <dd className="inline font-display tabular-nums text-orange">{state.hintsUsed}</dd>
                </div>
              </dl>
              <button type="button" autoFocus onClick={again} className="btn btn-primary btn-xl mt-8 w-full sm:w-auto sm:min-w-64">
                Play again
              </button>
            </>
          ) : (
            <>
              <h2 id="end-title" className="font-display text-[clamp(2.25rem,6.5vw,4rem)] font-black uppercase italic leading-none text-danger drop-shadow-[0_3px_0_var(--color-navy)]">
                Mission failed
              </h2>
              <p id="end-text" className="mt-5 text-xl font-semibold sm:text-2xl">
                Oxygen has run out…
              </p>
              <button type="button" autoFocus onClick={again} className="btn btn-danger-outline btn-xl mt-8 w-full sm:w-auto sm:min-w-64">
                <RotateCcw aria-hidden /> Try again
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
