// components/game/Game.tsx
"use client";
import { useGame } from "@/game/GameContext";
import { EndScreen } from "./EndScreen";
import { FeedbackToaster } from "./FeedbackToaster";
import { GameMenu } from "./GameMenu";
import { InventoryBar } from "./InventoryBar";
import { Journal } from "./Journal";
import { Room } from "./Room";
import { StartScreen } from "./StartScreen";
import { Timer } from "./Timer";

/** Top-level screen switcher: start → playing → end. */
export function Game() {
  const { state } = useGame();

  if (state.status === "idle") return <StartScreen />;

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-4 p-4">
      <FeedbackToaster />
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-bold tracking-tight">Station 9</h1>
        <div className="flex flex-wrap items-center gap-4">
          <Timer />
          <GameMenu />
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <Room />
          <InventoryBar />
        </div>
        <Journal />
      </div>

      {(state.status === "won" || state.status === "lost") && <EndScreen />}
    </div>
  );
}
