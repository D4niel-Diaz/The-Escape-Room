// game/reducer.ts
// THE BRAIN OF THE GAME. Every player action goes through gameReducer
// and returns a NEW state. All validation happens here, so the player
// can never skip a step, even if the UI has a bug.
import {
  GAME_DURATION,
  HINT_PENALTY,
  HOTSPOTS,
  HOTSPOTS_BY_ID,
  ITEMS,
  MAX_HINTS,
  PUZZLES,
  WRONG_ANSWER_PENALTY,
} from "./data";
import { applyReward, describeReward, getNextHint, lockedReason, meetsAll, normalizeAnswer } from "./rules";
import type { FeedbackType, GameAction, GameState, GameStatus } from "./type";

export function createInitialState(status: GameStatus = "idle"): GameState {
  return {
    status,
    timeLeft: GAME_DURATION,
    inventory: [],
    selectedItem: null,
    clues: [],
    solvedPuzzles: [],
    flags: [],
    inspected: [],
    usedOn: [],
    hintsUsed: 0,
    revealedHints: [],
    wrongAttempts: 0,
    feedback: null,
  };
}

/** Attach a message. FeedbackToaster shows it as a toast. */
function withFeedback(state: GameState, type: FeedbackType, message: string): GameState {
  return { ...state, feedback: { id: (state.feedback?.id ?? 0) + 1, type, message } };
}

// Actions that only make sense while the game is running.
const GAMEPLAY_ACTIONS: GameAction["type"][] = [
  "INSPECT",
  "SELECT_ITEM",
  "USE_ITEM_ON",
  "SUBMIT_PUZZLE",
  "USE_HINT",
  "TICK",
];

export function gameReducer(state: GameState, action: GameAction): GameState {
  // Edge case: ignore clicks and ticks before starting or after the game ends.
  if (GAMEPLAY_ACTIONS.includes(action.type) && state.status !== "playing") {
    return state;
  }

  switch (action.type) {
    case "START":
    case "RESTART":
      return createInitialState("playing");

    case "LOAD": {
      const loaded: GameState = { ...action.state, selectedItem: null, feedback: null };
      // Time ran out while the player was away: the game is already over.
      if (loaded.status === "playing" && loaded.timeLeft <= 0) return { ...loaded, timeLeft: 0, status: "lost" };
      return loaded;
    }

    case "TICK": {
      const timeLeft = state.timeLeft - action.seconds;
      if (timeLeft <= 0) return { ...state, timeLeft: 0, status: "lost" };
      return { ...state, timeLeft };
    }

    case "INSPECT": {
      const hotspot = HOTSPOTS_BY_ID[action.hotspotId];
      // 1. Locked? Say why, and change nothing else.
      if (!meetsAll(state, hotspot.requires)) {
        return withFeedback(state, "error", lockedReason(state, hotspot, "It won't budge."));
      }
      // 2. First time inspecting? Give the one-time reward.
      if (hotspot.reveals && !state.inspected.includes(hotspot.id)) {
        const next = applyReward(
          { ...state, inspected: [...state.inspected, hotspot.id] },
          hotspot.reveals,
        );
        return withFeedback(next, "info", describeReward(hotspot.reveals));
      }
      return state;
    }

    case "SELECT_ITEM": {
      if (!state.inventory.includes(action.itemId)) return state; // can't select what you don't have
      // Clicking the selected item again deselects it.
      const selectedItem = state.selectedItem === action.itemId ? null : action.itemId;
      return { ...state, selectedItem };
    }

    case "USE_ITEM_ON": {
      const itemId = state.selectedItem;
      if (!itemId) return state;
      const hotspot = HOTSPOTS_BY_ID[action.hotspotId];
      const accepts = hotspot.acceptsItem;

      if (!meetsAll(state, hotspot.requires)) {
        return withFeedback(state, "error", lockedReason(state, hotspot, "You can't reach it."));
      }
      if (!accepts || accepts.itemId !== itemId) {
        return withFeedback(
          { ...state, selectedItem: null },
          "wrong",
          `Nothing happens. The ${ITEMS[itemId].name} doesn't do anything here.`,
        );
      }
      if (state.usedOn.includes(hotspot.id)) {
        return withFeedback({ ...state, selectedItem: null }, "info", "You've already done that.");
      }

      const next = applyReward(
        {
          ...state,
          selectedItem: null,
          usedOn: [...state.usedOn, hotspot.id],
          // consume: true → remove the item (the fuse goes into the box)
          inventory: accepts.consume ? state.inventory.filter((i) => i !== itemId) : state.inventory,
        },
        accepts.reward,
      );
      return withFeedback(next, "success", accepts.message);
    }

    case "SUBMIT_PUZZLE": {
      const puzzle = PUZZLES[action.puzzleId];
      if (state.solvedPuzzles.includes(puzzle.id)) return state; // already solved

      // Anti-bypass: the puzzle's object must be unlocked.
      const hotspot = HOTSPOTS.find((h) => h.puzzleId === puzzle.id);
      if (hotspot && !meetsAll(state, hotspot.requires)) {
        return withFeedback(state, "error", lockedReason(state, hotspot, "It's locked."));
      }

      if (normalizeAnswer(action.answer) !== normalizeAnswer(puzzle.answer)) {
        // Anti brute-force: every wrong answer costs oxygen, and can end the game.
        const timeLeft = Math.max(0, state.timeLeft - WRONG_ANSWER_PENALTY);
        return withFeedback(
          {
            ...state,
            wrongAttempts: state.wrongAttempts + 1,
            timeLeft,
            status: timeLeft === 0 ? "lost" : state.status,
          },
          "wrong",
          `Incorrect. The lock vents oxygen: −${WRONG_ANSWER_PENALTY}s.`,
        );
      }

      let next = applyReward(
        { ...state, solvedPuzzles: [...state.solvedPuzzles, puzzle.id] },
        puzzle.reward,
      );
      if (puzzle.winsGame) next = { ...next, status: "won" };
      return withFeedback(next, "success", puzzle.successMessage);
    }

    case "USE_HINT": {
      if (state.hintsUsed >= MAX_HINTS) {
        return withFeedback(state, "error", "No hints left. You're on your own!");
      }
      const hint = getNextHint(state);
      if (state.revealedHints.includes(hint.text)) {
        // Fair: don't charge for a hint you already have.
        return withFeedback(state, "info", `You already have this hint: ${hint.text}`);
      }
      const timeLeft = Math.max(0, state.timeLeft - HINT_PENALTY); // never below 0
      const next: GameState = {
        ...state,
        hintsUsed: state.hintsUsed + 1,
        revealedHints: [...state.revealedHints, hint.text],
        timeLeft,
        status: timeLeft === 0 ? "lost" : state.status,
      };
      return withFeedback(next, "info", `Hint (−${HINT_PENALTY}s): ${hint.text}`);
    }
  }
}
