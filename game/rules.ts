// game/rules.ts
// Small pure helpers: same input → same output, no side effects.
import { CLUES, HINTS, ITEMS } from "./data";
import type { Condition, GameState, Hint, Hotspot, Reward } from "./type";

/** Is ONE prerequisite met? */
export function meetsCondition(state: GameState, condition: Condition): boolean {
  switch (condition.type) {
    case "clue":
      return state.clues.includes(condition.id);
    case "puzzle":
      return state.solvedPuzzles.includes(condition.id);
    case "flag":
      return state.flags.includes(condition.id);
  }
}

/** Are ALL prerequisites met? No prerequisites = true. */
export function meetsAll(state: GameState, conditions: Condition[] = []): boolean {
  return conditions.every((c) => meetsCondition(state, c));
}

/**
 * Why is this object locked? The message of the first unmet condition,
 * else the hotspot's own lockedMessage, else `fallback`.
 */
export function lockedReason(state: GameState, hotspot: Hotspot, fallback: string): string {
  const missing = hotspot.requires?.find((c) => !meetsCondition(state, c));
  return missing?.message ?? hotspot.lockedMessage ?? fallback;
}

/** Add values to a list, skipping ones already there. */
function addUnique<T>(list: T[], values: T[] = []): T[] {
  return [...list, ...values.filter((v) => !list.includes(v))];
}

/** Give the player a reward. Returns a NEW state. */
export function applyReward(state: GameState, reward: Reward): GameState {
  return {
    ...state,
    inventory: addUnique(state.inventory, reward.items),
    clues: addUnique(state.clues, reward.clues),
    flags: addUnique(state.flags, reward.flags),
  };
}

/** e.g. "New clue: Sticky note" */
export function describeReward(reward: Reward): string {
  const parts: string[] = [];
  reward.items?.forEach((id) => parts.push(`Picked up: ${ITEMS[id].name}`));
  reward.clues?.forEach((id) => parts.push(`New clue: ${CLUES[id].title}`));
  return parts.join(" · ") || "Something changed…";
}

/**
 * The first hint the player can use right now: its `requires` are met
 * and its `doneWhen` is not met yet. Falls back to the last hint.
 */
export function getNextHint(state: GameState): Hint {
  return (
    HINTS.find((h) => meetsAll(state, h.requires) && !meetsCondition(state, h.doneWhen)) ??
    HINTS[HINTS.length - 1]
  );
}

/** Compare answers ignoring spaces and letter case. */
export function normalizeAnswer(answer: string): string {
  return answer.replace(/\s+/g, "").toLowerCase();
}

/** 125 → "02:05" */
export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}
