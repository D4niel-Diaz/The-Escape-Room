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
  const ended = state.status === "won" || state.status === "lost";

  // Loading screen, then the landing page with START GAME.
  if (state.status === "idle") return <EntryFlow />;

  return (
    // Desktop (lg+): exactly one screen tall, no page scroll; the room takes all the space it can.
    // Tablet and phone: normal page flow (room, clues, inventory).
    <main className="flex min-h-dvh flex-col bg-navy text-ink lg:h-dvh lg:overflow-hidden">
      <FeedbackToaster />
      <div inert={ended} className="screen-enter flex flex-1 flex-col gap-3 p-2 sm:p-3 lg:min-h-0">
        <header className="panel flex flex-wrap items-center gap-x-4 gap-y-2 overflow-hidden p-1.5 pr-2 md:flex-nowrap md:gap-x-5 lg:gap-x-6">
          <h1 className="angled-tag self-stretch rounded-l-xs">Station 9</h1>
          <Timer />
          <GameMenu />
        </header>

        {/* Desktop: room + clues side by side, inventory under the room, sized to fit the
            viewport (see .game-stage / .game-grid in globals.css).
            Tablet and phone: everything stacks (room, clues, inventory), which is also the DOM/tab order. */}
        <div className="game-stage lg:min-h-0 lg:flex-1">
        <div className="game-grid flex flex-col gap-3 lg:grid">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <Room />
          </div>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <Journal />
          </div>
          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <InventoryBar />
          </div>
        </div>
        </div>
      </div>

      {ended && <EndScreen />}
    </main>
  );
}
