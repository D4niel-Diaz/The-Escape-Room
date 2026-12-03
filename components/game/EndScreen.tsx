// components/game/EndScreen.tsx
"use client";
import { GAME_DURATION } from "@/game/data";
import { useGame } from "@/game/GameContext";
import { formatTime } from "@/game/rules";
import { cn } from "@/lib/utils";
import { DoorArt, OxygenTankArt } from "./illustrations";

/** Overlay shown when the game is won or lost. */
export function EndScreen() {
  const { state, dispatch } = useGame();
  const won = state.status === "won";

  const stats = [
    { label: "Time used", value: formatTime(GAME_DURATION - state.timeLeft) },
    { label: "Hints", value: state.hintsUsed },
    { label: "Mistakes", value: state.wrongAttempts },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="end-title"
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-night-950/85 p-4 duration-300 fade-in"
    >
      <div className="w-full max-w-md animate-in rounded-card bg-night-900 p-6 text-center shadow-board ring-1 ring-night-700 duration-300 fade-in zoom-in-95 sm:p-8">
        <div className="mx-auto h-36 w-28">
          {won ? <DoorArt on open /> : <OxygenTankArt level={0} className="mx-auto" />}
        </div>
        <p className={cn("mt-5 text-xs font-semibold uppercase tracking-[0.3em]", won ? "text-lamp" : "text-coral")}>
          {won ? "Mission complete" : "Mission failed"}
        </p>
        <h2 id="end-title" className="mt-2 font-display text-4xl font-bold">
          {won ? "You escaped!" : "Oxygen depleted"}
        </h2>
        <p className="mt-3 leading-relaxed text-night-300">
          {won
            ? "The blast door opens and fresh air rushes in."
            : "The lights fade as the last of the oxygen runs out."}
        </p>

        <dl className="mt-6 grid grid-cols-3 gap-2">
          {stats.map(({ label, value }) => (
            <div key={label} className="rounded-tile bg-night-800 px-2 py-3 ring-1 ring-night-700">
              <dt className="tag text-night-300">{label}</dt>
              <dd className="mt-2 font-display text-2xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <button type="button" className="start-button mt-8 w-full" autoFocus onClick={() => dispatch({ type: "RESTART" })}>
          Play again
        </button>
      </div>
    </div>
  );
}
