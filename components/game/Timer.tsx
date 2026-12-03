// components/game/Timer.tsx
"use client";
import { GAME_DURATION, LOW_TIME_WARNING } from "@/game/data";
import { useGame } from "@/game/GameContext";
import { formatTime } from "@/game/rules";
import { cn } from "@/lib/utils";

/** Only DISPLAYS the time. The ticking happens in GameProvider. */
export function Timer() {
  const { state } = useGame();
  const low = state.timeLeft <= LOW_TIME_WARNING;
  const left = state.timeLeft / GAME_DURATION;
  // Lamp orange when full, shifting to coral red as the oxygen drains.
  const barColor = `color-mix(in oklab, var(--color-coral) ${Math.round((1 - left) * 100)}%, var(--color-lamp))`;

  return (
    <div className="w-full sm:max-w-sm lg:w-80">
      <div className="flex items-end justify-between gap-4">
        <span className="flex items-center gap-2 pb-1 text-xs font-semibold uppercase tracking-[0.25em] text-night-300">
          <span aria-hidden className={cn("size-2 rounded-full", low ? "blink bg-coral" : "bg-lamp")} />
          Oxygen
        </span>
        <span
          role="timer"
          aria-label={`${formatTime(state.timeLeft)} of oxygen remaining`}
          className={cn(
            "font-display text-5xl font-semibold leading-none tabular-nums transition-colors duration-500",
            low ? "text-coral" : "text-paper",
          )}
        >
          {formatTime(state.timeLeft)}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Oxygen remaining"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(left * 100)}
        className="mt-3 h-3 overflow-hidden rounded-full bg-night-800 ring-1 ring-night-700"
      >
        <div
          className="h-full rounded-full transition-[width] duration-1000 ease-linear"
          style={{ width: `${left * 100}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}
