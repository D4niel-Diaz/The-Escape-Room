// components/game/oxygen.ts
// Display-only helpers for the oxygen meter (the timer logic itself lives in GameProvider).
import { GAME_DURATION } from "@/game/data";

/** Under 20% oxygen the timer, meter and room turn red. */
export const LOW_OXYGEN = 0.2;

export const oxygenLeft = (timeLeft: number) => timeLeft / GAME_DURATION;
export const isLowOxygen = (timeLeft: number) => oxygenLeft(timeLeft) < LOW_OXYGEN;
