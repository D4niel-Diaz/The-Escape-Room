// game/storage.ts
// Save / load to localStorage. Everything is wrapped in try/catch because
// localStorage can be blocked (private mode) or contain broken data.
import { CLUES, GAME_DURATION, HINTS, HOTSPOTS_BY_ID, ITEMS, MAX_HINTS, PUZZLES } from "./data";
import type { ClueId, FlagId, GameState, GameStatus, HotspotId, ItemId, PuzzleId } from "./type";

const SAVE_VERSION = 1; // bump this if GameState changes shape
export const AUTOSAVE_KEY = "station9:autosave";
export const MANUAL_SAVE_KEY = "station9:save";

interface SaveFile {
  version: number;
  savedAt: number;
  state: GameState;
}

export function saveGame(key: string, state: GameState): boolean {
  try {
    const file: SaveFile = {
      version: SAVE_VERSION,
      savedAt: Date.now(),
      state: { ...state, selectedItem: null, feedback: null }, // don't save temporary UI bits
    };
    localStorage.setItem(key, JSON.stringify(file));
    return true;
  } catch {
    return false; // storage full or blocked
  }
}

export function loadGame(key: string): GameState | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const file: unknown = JSON.parse(raw);
    if (typeof file !== "object" || file === null) return null;
    const { version, state } = file as Record<string, unknown>;
    if (version !== SAVE_VERSION) return null;
    return parseState(state);
  } catch {
    return null; // broken JSON → act like there's no save
  }
}

export function clearSave(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/** Seconds since this save was written (0 if unknown or the clock looks wrong). */
export function secondsSinceSave(key: string): number {
  try {
    const file: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    if (typeof file !== "object" || file === null) return 0;
    const { savedAt } = file as Record<string, unknown>;
    if (typeof savedAt !== "number") return 0;
    return Math.max(0, Math.floor((Date.now() - savedAt) / 1000));
  } catch {
    return 0;
  }
}

// ---------- Validation ----------
// A save is only accepted if EVERY value is one the game itself could have produced:
// known ids only, numbers inside their limits. Anything else counts as "no save",
// so a tampered or outdated save can never crash the UI (e.g. CLUES["fake"].title).

const STATUSES: readonly GameStatus[] = ["idle", "playing", "won", "lost"];
const FLAGS: readonly FlagId[] = ["power-on"];
const ITEM_IDS = Object.keys(ITEMS) as ItemId[];
const CLUE_IDS = Object.keys(CLUES) as ClueId[];
const PUZZLE_IDS = Object.keys(PUZZLES) as PuzzleId[];
const HOTSPOT_IDS = Object.keys(HOTSPOTS_BY_ID) as HotspotId[];
const HINT_TEXTS = HINTS.map((h) => h.text);

/** Is `value` one of the `allowed` values? */
function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value);
}

/** Whole number between min and max (inclusive)? */
function isIntInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

/** An array whose every entry is one of `allowed`, with no duplicates. */
function isListOf<T extends string>(value: unknown, allowed: readonly T[]): value is T[] {
  return (
    Array.isArray(value) &&
    value.every((v) => isOneOf(v, allowed)) &&
    new Set(value).size === value.length
  );
}

/** Checks a loaded value and returns a clean GameState (only known fields), or null. */
export function parseState(value: unknown): GameState | null {
  if (typeof value !== "object" || value === null) return null;
  const { status, timeLeft, hintsUsed, wrongAttempts, inventory, clues, solvedPuzzles, flags, inspected, usedOn, revealedHints } =
    value as Record<string, unknown>;

  if (
    !isOneOf(status, STATUSES) ||
    !isIntInRange(timeLeft, 0, GAME_DURATION) ||
    !isIntInRange(hintsUsed, 0, MAX_HINTS) ||
    !isIntInRange(wrongAttempts, 0, Number.MAX_SAFE_INTEGER) ||
    !isListOf(inventory, ITEM_IDS) ||
    !isListOf(clues, CLUE_IDS) ||
    !isListOf(solvedPuzzles, PUZZLE_IDS) ||
    !isListOf(flags, FLAGS) ||
    !isListOf(inspected, HOTSPOT_IDS) ||
    !isListOf(usedOn, HOTSPOT_IDS) ||
    !isListOf(revealedHints, HINT_TEXTS) ||
    revealedHints.length > hintsUsed // every revealed hint was paid for with one hint use
  ) {
    return null;
  }

  // Build a fresh object: extra keys in the save are dropped, UI-only bits reset.
  return {
    status,
    timeLeft,
    inventory,
    selectedItem: null,
    clues,
    solvedPuzzles,
    flags,
    inspected,
    usedOn,
    hintsUsed,
    revealedHints,
    wrongAttempts,
    feedback: null,
  };
}
