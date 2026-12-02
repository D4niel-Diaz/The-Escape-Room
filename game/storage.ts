// game/storage.ts
// Save / load to localStorage. Everything is wrapped in try/catch because
// localStorage can be blocked (private mode) or contain broken data.
import type { GameState, GameStatus } from "./type";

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
    const file = JSON.parse(raw) as Partial<SaveFile>;
    if (file.version !== SAVE_VERSION || !isValidState(file.state)) return null;
    return file.state;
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

const STATUSES: GameStatus[] = ["idle", "playing", "won", "lost"];

/** Type guard: checks the shape so a tampered save can't crash the game. */
function isValidState(value: unknown): value is GameState {
  if (typeof value !== "object" || value === null) return false;
  const s = value as Record<string, unknown>;
  return (
    STATUSES.includes(s.status as GameStatus) &&
    typeof s.timeLeft === "number" &&
    s.timeLeft >= 0 &&
    typeof s.hintsUsed === "number" &&
    typeof s.wrongAttempts === "number" &&
    ["inventory", "clues", "solvedPuzzles", "flags", "inspected", "usedOn", "revealedHints"].every(
      (k) => Array.isArray(s[k]),
    )
  );
}
