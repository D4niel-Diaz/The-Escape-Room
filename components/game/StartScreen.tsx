// components/game/StartScreen.tsx
// ============================================================
// The landing page, shown after the loading screen.
// START GAME dispatches START, which switches Game.tsx to the room.
// Elements slide in one after another (see .rise in globals.css).
// ============================================================
"use client";
import { Clock, DoorOpen, KeyRound, Lightbulb, Play, Puzzle, Search } from "lucide-react";
import { ClueBoard } from "@/components/entry/ClueBoard";
import { GAME_DURATION, MAX_HINTS } from "@/game/data";
import { useGame } from "@/game/GameContext";

/** Entrance delay for the staggered animation. */
function rise(delayMs: number): React.CSSProperties {
  return { "--rise-delay": `${delayMs}ms` } as React.CSSProperties;
}

const STEPS = [
  { icon: Search, title: "Explore", text: "Click around the lab. Posters, plaques and walls hide clues." },
  { icon: KeyRound, title: "Solve", text: "Use what you find to crack a keypad, a wiring panel and a dial." },
  { icon: DoorOpen, title: "Escape", text: "Restore the power and open the blast door before the oxygen runs out." },
];

export function StartScreen() {
  const { dispatch, hasAutosave, continueGame } = useGame();
  const minutes = GAME_DURATION / 60;

  return (
    <main className="entry-bg relative min-h-dvh overflow-hidden text-paper">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-14 pt-12 sm:px-6 lg:min-h-[85dvh] lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        {/* ---------- Hero text ---------- */}
        <section aria-labelledby="game-title">
          <p className="rise text-xs font-semibold uppercase tracking-[0.3em] text-lamp" style={rise(0)}>
            Research Station 9 · Emergency protocol
          </p>

          <h1 id="game-title" className="rise mt-4 font-display font-bold" style={rise(100)}>
            <span className="block text-[clamp(3.5rem,13vw,7rem)] leading-[0.88] text-lamp drop-shadow-[0_0_28px_rgb(246_160_77/0.35)]">
              Blackout
            </span>
            <span className="mt-2 block text-[clamp(1.6rem,5vw,2.6rem)] font-semibold leading-tight">
              at Station&nbsp;9
            </span>
          </h1>

          <p className="rise mt-6 max-w-md text-base leading-relaxed text-night-300 sm:text-lg" style={rise(200)}>
            The power is dead, the exit is sealed and the backup oxygen is running out. Follow the clues,
            crack three linked locks and get out in {minutes} minutes.
          </p>

          <div className="rise mt-9 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center" style={rise(320)}>
            <button type="button" className="start-button" onClick={() => dispatch({ type: "START" })}>
              <Play aria-hidden className="size-6 fill-current" />
              Start game
            </button>
            {hasAutosave && (
              <button
                type="button"
                onClick={continueGame}
                className="inline-flex h-14 items-center justify-center whitespace-nowrap rounded-2xl px-6 font-display text-lg font-semibold text-paper ring-2 ring-night-700 transition hover:bg-night-800 hover:ring-night-300 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-paper"
              >
                Continue saved game
              </button>
            )}
          </div>

          <ul aria-label="Game details" className="rise mt-8 flex flex-wrap gap-2" style={rise(440)}>
            {[
              { icon: Clock, label: `${minutes}:00 countdown` },
              { icon: Puzzle, label: "3 linked puzzles" },
              { icon: Lightbulb, label: `${MAX_HINTS} hints` },
            ].map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 rounded-full bg-night-900/80 px-3.5 py-1.5 text-sm text-night-300 ring-1 ring-night-700"
              >
                <Icon aria-hidden className="size-4 text-lamp" />
                {label}
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Artwork ---------- */}
        <div className="rise" style={rise(180)}>
          <ClueBoard />
        </div>
      </div>

      {/* ---------- How it works ---------- */}
      <section aria-labelledby="how-title" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <h2 id="how-title" className="rise font-display text-2xl font-semibold" style={rise(560)}>
          How to escape
        </h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              className="rise rounded-2xl bg-night-900/80 p-5 ring-1 ring-night-700"
              style={rise(640 + i * 90)}
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-lamp/15 text-lamp">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="font-display text-lg font-semibold">
                  <span className="mr-1.5 text-night-300">{i + 1}.</span>
                  {title}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-night-300">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-night-300">Your progress saves automatically, so you can pick up where you left off.</p>
      </section>
    </main>
  );
}
