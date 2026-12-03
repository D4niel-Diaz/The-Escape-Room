// components/game/StartScreen.tsx
// ============================================================
// The landing page, shown after the loading screen.
// START GAME dispatches START, which switches Game.tsx to the room.
// Full-bleed hero art with all text as HTML on navy gradients:
//   phone  : centred, short story, full-width button, plain info list
//   tablet : left column, stronger gradient (text never on the face)
//   desktop: left column; the art starts 25% in so the face sits ~60% across
// ============================================================
"use client";
import { Clock, Lightbulb, Puzzle } from "lucide-react";
import { ArtImage } from "@/components/ArtImage";
import { ART } from "@/game/art";
import { LANDING_IMAGE_SIZES } from "@/game/assets";
import { GAME_DURATION, MAX_HINTS, PUZZLES } from "@/game/data";
import { useGame } from "@/game/GameContext";
import { formatTime } from "@/game/rules";
import { cn } from "@/lib/utils";

/** Entrance delay for the staggered animation. */
function rise(delayMs: number): React.CSSProperties {
  return { "--rise-delay": `${delayMs}ms` } as React.CSSProperties;
}

const PUZZLE_COUNT = Object.keys(PUZZLES).length;

export function StartScreen() {
  const { dispatch, hasAutosave, continueGame } = useGame();
  const minutes = GAME_DURATION / 60;

  // Read from the game constants, so they stay right if the game changes.
  const facts = [
    { icon: Clock, value: formatTime(GAME_DURATION), label: "countdown" },
    { icon: Puzzle, value: `${PUZZLE_COUNT} linked`, label: "puzzles" },
    { icon: Lightbulb, value: `${MAX_HINTS} hints`, label: null },
  ];

  return (
    <main className="relative isolate min-h-dvh overflow-hidden bg-navy text-ink">
      {/* ---------- Hero art (decorative: everything it says is in the text) ---------- */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 lg:left-[25%] lg:[mask-image:linear-gradient(90deg,transparent,black_30%)]"
      >
        <ArtImage
          art={ART.landing}
          sizes={LANDING_IMAGE_SIZES}
          priority
          imgClassName="object-[53%_18%] md:object-[25%_center] lg:object-[35%_center]"
        />
      </div>

      {/* Readability: phone = overall dim + strong bottom fade; tablet/desktop = fade from the left */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-navy/45 md:hidden" />
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 bg-gradient-to-t from-navy from-30% via-navy/85 via-55% to-transparent to-85%",
          "md:bg-gradient-to-r md:from-navy/95 md:from-0% md:via-navy/85 md:via-45% md:to-transparent md:to-75%",
          "lg:from-navy/90 lg:via-navy/75 lg:via-30% lg:to-55%",
        )}
      />
      {/* Soft fade at the bottom so the hero blends into the page */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-navy to-transparent" />

      {/* ---------- Content ---------- */}
      <div className="mx-auto flex min-h-dvh max-w-7xl flex-col justify-end px-5 pt-24 pb-10 sm:px-6 md:justify-center md:py-16 lg:px-8">
        <section aria-labelledby="game-title" className="mx-auto w-full max-w-md text-center md:mx-0 md:max-w-[30rem] md:text-left lg:max-w-[35rem]">
          <h1
            id="game-title"
            className="rise font-display text-[40px] font-black uppercase italic leading-[0.95] tracking-[-0.02em] [text-shadow:0_3px_14px_color-mix(in_srgb,var(--color-navy)_85%,transparent)] md:text-[clamp(48px,6vw,96px)]"
            style={rise(0)}
          >
            <span className="block">Blackout</span>
            <span className="block whitespace-nowrap">
              <span className="text-orange">At</span> Station 9
            </span>
          </h1>

          {/* Shortened on phones, as in the mockup (the hidden one is display:none, so it isn't read twice) */}
          <p className="rise mt-5 text-base leading-relaxed text-cream md:hidden" style={rise(80)}>
            You wake up inside Research Station 9 during a blackout. Escape in {minutes} minutes.
          </p>
          <p className="rise mt-6 hidden max-w-[32rem] text-lg leading-[1.6] text-cream md:block" style={rise(80)}>
            You wake up inside Research Station 9 during a blackout. The power is dead, the exit is sealed, and your
            oxygen is running out. Escape in {minutes} minutes.
          </p>

          <div className="rise mt-8 flex flex-col gap-3 md:flex-row md:items-center" style={rise(160)}>
            <button
              type="button"
              className="btn btn-primary btn-xl w-full rounded-[10px] px-12 md:w-auto"
              onClick={() => dispatch({ type: "START" })}
            >
              Start game
            </button>
            {hasAutosave && (
              <button type="button" className="btn btn-secondary min-h-14 rounded-[10px] px-6 text-base" onClick={continueGame}>
                Continue saved game
              </button>
            )}
          </div>

          {/* Phone: a plain centred list. Tablet/desktop: three boxes in a row. */}
          <ul
            aria-label="Game details"
            className="rise mx-auto mt-8 flex w-fit flex-col gap-3 md:mx-0 md:w-auto md:flex-row md:flex-wrap md:gap-3"
            style={rise(240)}
          >
            {facts.map(({ icon: Icon, value, label }) => (
              <li
                key={value}
                className="flex items-center gap-3 text-left md:min-h-16 md:rounded-[10px] md:bg-navy/80 md:px-4 md:py-3 md:ring-1 md:ring-line"
              >
                <Icon aria-hidden className="size-6 shrink-0 text-orange md:size-7" strokeWidth={2} />
                <span className="leading-tight">
                  <span className="block font-bold">{value}</span>
                  {label && <span className="block text-sm text-cream/85">{label}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
