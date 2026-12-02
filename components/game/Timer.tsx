// components/game/Timer.tsx
"use client";
import { Progress } from "@/components/ui/progress";
import { GAME_DURATION, LOW_TIME_WARNING } from "@/game/data";
import { useGame } from "@/game/GameContext";
import { formatTime } from "@/game/rules";
import { cn } from "@/lib/utils";

/** Only DISPLAYS the time. The ticking happens in GameProvider. */
export function Timer() {
  const { state } = useGame();
  const low = state.timeLeft <= LOW_TIME_WARNING;

  return (
    <div className="flex min-w-32 flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs text-muted-foreground">Oxygen</span>
        <span
          role="timer"
          aria-label={`${formatTime(state.timeLeft)} remaining`}
          className={cn("font-mono text-lg font-bold tabular-nums", low && "animate-pulse text-red-500")}
        >
          {formatTime(state.timeLeft)}
        </span>
      </div>
      <Progress
        aria-label="Oxygen remaining"
        value={(state.timeLeft / GAME_DURATION) * 100}
        className={cn(low && "[&_[data-slot=progress-indicator]]:bg-red-500")}
      />
    </div>
  );
}
