// components/game/Game.tsx
"use client";
import { EntryFlow } from "@/components/entry/EntryFlow";
import { useGame } from "@/game/GameContext";
import { EndScreen } from "./EndScreen";
import { FeedbackToaster } from "./FeedbackToaster";
import { GameMenu } from "./GameMenu";
import { InventoryBar } from "./InventoryBar";
import { Journal } from "./Journal";
import { Room } from "./Room";
import { Timer } from "./Timer";

/** Top-level screen switcher: loading → landing → playing → end. */
export function Game() {
  const { state } = useGame();

  // Loading screen, then the landing page with START GAME.
  if (state.status === "idle") return <EntryFlow />;

  // Same background, width and side margins as the landing page; the content fades in.
  return (
    <main className="entry-bg relative min-h-dvh overflow-hidden text-paper">
      <FeedbackToaster />
      <div className="screen-enter mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-8 pb-14 sm:px-6">
        <header className="grid items-end gap-x-8 gap-y-5 lg:grid-cols-[1fr_auto_1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lamp">Emergency protocol · Lab B</p>
            <h1 className="mt-2 font-display text-4xl font-bold leading-none sm:text-5xl">
              Station <span className="text-lamp">9</span>
            </h1>
          </div>
          <Timer />
          <div className="lg:justify-self-end">
            <GameMenu />
          </div>
        </header>

        {/* Clue board stays on the right from tablet width up; it only stacks below on phones. */}
        <div className="grid gap-6 md:grid-cols-[1fr_280px] lg:grid-cols-[1fr_320px]">
          <div className="flex flex-col gap-6">
            <Room />
            <InventoryBar />
          </div>
          <Journal />
        </div>
      </div>

      {(state.status === "won" || state.status === "lost") && <EndScreen />}
    </main>
  );
}
