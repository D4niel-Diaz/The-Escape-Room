// components/game/Timer.tsx
"use client";
import { Timer as TimerIcon } from "lucide-react";
import { useGame } from "@/game/GameContext";
import { formatTime } from "@/game/rules";
import { cn } from "@/lib/utils";
import { isLowOxygen, oxygenLeft } from "./oxygen";

/** Only DISPLAYS the time. The ticking happens in GameProvider. */
export function Timer() {
  const { state } = useGame();
  const low = isLowOxygen(state.timeLeft);
  const left = oxygenLeft(state.timeLeft);

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
      <div className="flex items-center gap-2">
        <TimerIcon aria-hidden className="size-5 text-danger sm:size-6" strokeWidth={2.25} />
        <span
          role="timer"
          aria-label={`${formatTime(state.timeLeft)} of oxygen remaining`}
          className={cn("font-display text-2xl font-bold leading-none text-danger tabular-nums sm:text-3xl", low && "timer-pulse")}
        >
          {formatTime(state.timeLeft)}
        </span>
      </div>

      <span aria-hidden className="h-8 w-px shrink-0 bg-line" />

      <div className="min-w-16 flex-1 sm:max-w-56">
        <p className={cn("label-caps mb-1.5 normal-case tracking-normal", low ? "text-danger" : "text-ink")}>
          Oxygen{low && " low"}
        </p>
        <div
          role="progressbar"
          aria-label="Oxygen remaining"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(left * 100)}
          className="h-2.5 overflow-hidden rounded-full bg-navy ring-1 ring-line"
        >
          {/* clip-path animates on the GPU; linear because it drains at a constant rate */}
          <div
            className={cn(
              "h-full rounded-full transition-[clip-path,background-color] duration-1000 ease-linear",
              low ? "bg-danger" : "bg-orange",
            )}
            style={{ clipPath: `inset(0 ${100 - left * 100}% 0 0 round 999px)` }}
          />
        </div>
      </div>
    </div>
  );
}
