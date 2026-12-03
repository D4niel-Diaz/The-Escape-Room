// components/game/MemoCard.tsx
"use client";
import type { Clue } from "@/game/type";
import { cn } from "@/lib/utils";
import { PinDot } from "./illustrations";

/** A clue as a small cream memo pinned to the board (like the landing page memo). */
export function MemoCard({ clue, tilt = 0, className }: { clue: Clue; tilt?: number; className?: string }) {
  return (
    <div
      className={cn("relative rounded-tile bg-paper px-4 pt-5 pb-4 text-night-900 shadow-card", className)}
      style={{ rotate: `${tilt}deg` }}
    >
      <PinDot className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      <p className="tag opacity-60">{clue.title}</p>
      <p className="mt-2 font-display text-base font-semibold leading-snug">{clue.text}</p>
    </div>
  );
}
