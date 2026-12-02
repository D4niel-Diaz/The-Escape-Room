// game/reducer.test.ts — run with: npm test
// These tests check the game RULES without any UI.
import { describe, expect, it } from "vitest";
import { GAME_DURATION, HINT_PENALTY, MAX_HINTS } from "./data";
import { createInitialState, gameReducer } from "./reducer";
import { getNextHint } from "./rules";
import { loadGame, saveGame } from "./storage";
import type { GameAction, GameState } from "./type";

/** Apply many actions in a row, starting from a fresh game. */
function play(actions: GameAction[], start: GameState = createInitialState("playing")) {
  return actions.reduce(gameReducer, start);
}

/** Every step needed to win, in order. */
const WINNING_PATH: GameAction[] = [
  { type: "INSPECT", hotspotId: "poster" },
  { type: "INSPECT", hotspotId: "plaque" },
  { type: "SUBMIT_PUZZLE", puzzleId: "keypad", answer: "1987" },
  { type: "SELECT_ITEM", itemId: "uv-flashlight" },
  { type: "USE_ITEM_ON", hotspotId: "wall" },
  { type: "SUBMIT_PUZZLE", puzzleId: "wires", answer: "red-3,blue-1,yellow-2" },
  { type: "SELECT_ITEM", itemId: "fuse" },
  { type: "USE_ITEM_ON", hotspotId: "fuse-box" },
  { type: "INSPECT", hotspotId: "terminal" },
  { type: "SUBMIT_PUZZLE", puzzleId: "door-dial", answer: "407" },
];

describe("full playthrough", () => {
  it("wins when every step is done in order", () => {
    expect(play(WINNING_PATH).status).toBe("won");
  });

  it("accepts answers with different spacing and case", () => {
    const s = play([
      { type: "INSPECT", hotspotId: "poster" },
      { type: "SUBMIT_PUZZLE", puzzleId: "keypad", answer: " 19 87 " },
    ]);
    expect(s.solvedPuzzles).toContain("keypad");
  });
});

describe("prerequisites cannot be bypassed", () => {
  it("rejects the correct keypad code before finding the note", () => {
    const s = play([{ type: "SUBMIT_PUZZLE", puzzleId: "keypad", answer: "1987" }]);
    expect(s.solvedPuzzles).not.toContain("keypad");
    expect(s.feedback?.type).toBe("error");
  });

  it("rejects the door code without power", () => {
    const s = play([{ type: "SUBMIT_PUZZLE", puzzleId: "door-dial", answer: "407" }]);
    expect(s.status).toBe("playing");
  });

  it("terminal gives no clue without power", () => {
    const s = play([{ type: "INSPECT", hotspotId: "terminal" }]);
    expect(s.clues).not.toContain("door-code");
  });

  it("does not solve a puzzle twice", () => {
    const once = play(WINNING_PATH.slice(0, 3));
    const twice = gameReducer(once, WINNING_PATH[2]);
    expect(twice).toBe(once);
  });
});

describe("items", () => {
  it("cannot select an item you don't have", () => {
    const s = play([{ type: "SELECT_ITEM", itemId: "fuse" }]);
    expect(s.selectedItem).toBeNull();
  });

  it("clicking the selected item again deselects it", () => {
    const s = play([
      ...WINNING_PATH.slice(0, 3),
      { type: "SELECT_ITEM", itemId: "uv-flashlight" },
      { type: "SELECT_ITEM", itemId: "uv-flashlight" },
    ]);
    expect(s.selectedItem).toBeNull();
  });

  it("using the wrong item gives an error and changes nothing", () => {
    const s = play([
      ...WINNING_PATH.slice(0, 3),
      { type: "SELECT_ITEM", itemId: "uv-flashlight" },
      { type: "USE_ITEM_ON", hotspotId: "fuse-box" },
    ]);
    expect(s.flags).not.toContain("power-on");
    expect(s.selectedItem).toBeNull();
    expect(s.feedback?.type).toBe("error");
  });

  it("consumes the fuse after use but keeps the flashlight", () => {
    const s = play(WINNING_PATH.slice(0, 8));
    expect(s.inventory).not.toContain("fuse");
    expect(s.inventory).toContain("uv-flashlight");
    expect(s.flags).toContain("power-on");
  });

  it("inspecting twice does not duplicate clues", () => {
    const s = play([
      { type: "INSPECT", hotspotId: "poster" },
      { type: "INSPECT", hotspotId: "poster" },
    ]);
    expect(s.clues).toEqual(["desk-note"]);
  });
});

describe("puzzles", () => {
  it("counts wrong answers", () => {
    const s = play([
      { type: "INSPECT", hotspotId: "poster" },
      { type: "SUBMIT_PUZZLE", puzzleId: "keypad", answer: "0000" },
    ]);
    expect(s.wrongAttempts).toBe(1);
    expect(s.solvedPuzzles).toEqual([]);
  });
});

describe("timer", () => {
  it("counts down one second per tick", () => {
    expect(play([{ type: "TICK" }]).timeLeft).toBe(GAME_DURATION - 1);
  });

  it("loses when time reaches zero", () => {
    const s = play([{ type: "TICK" }], { ...createInitialState("playing"), timeLeft: 1 });
    expect(s.status).toBe("lost");
    expect(s.timeLeft).toBe(0);
  });

  it("ignores actions after the game ends", () => {
    const lost: GameState = { ...createInitialState("playing"), status: "lost" };
    expect(play([{ type: "INSPECT", hotspotId: "poster" }], lost)).toBe(lost);
  });

  it("ignores ticks before the game starts", () => {
    const idle = createInitialState();
    expect(gameReducer(idle, { type: "TICK" })).toBe(idle);
  });
});

describe("hints", () => {
  it("follows the player's progress", () => {
    const fresh = createInitialState("playing");
    expect(getNextHint(fresh).doneWhen).toEqual({ type: "clue", id: "desk-note" });
    const afterPoster = play([{ type: "INSPECT", hotspotId: "poster" }]);
    expect(getNextHint(afterPoster).doneWhen).toEqual({ type: "puzzle", id: "keypad" });
  });

  it("costs time and is limited", () => {
    let s = gameReducer(createInitialState("playing"), { type: "USE_HINT" });
    expect(s.timeLeft).toBe(GAME_DURATION - HINT_PENALTY);

    // Make progress between hints so each one is new.
    s = play([{ type: "INSPECT", hotspotId: "poster" }, { type: "USE_HINT" }], s);
    s = play(
      [
        { type: "INSPECT", hotspotId: "plaque" },
        { type: "SUBMIT_PUZZLE", puzzleId: "keypad", answer: "1987" },
        { type: "USE_HINT" },
      ],
      s,
    );
    expect(s.hintsUsed).toBe(MAX_HINTS);

    const after = gameReducer(s, { type: "USE_HINT" });
    expect(after.hintsUsed).toBe(MAX_HINTS);
    expect(after.feedback?.type).toBe("error");
  });

  it("does not charge for the same hint twice", () => {
    const s = play([{ type: "USE_HINT" }, { type: "USE_HINT" }]);
    expect(s.hintsUsed).toBe(1);
  });

  it("loses if a hint uses up the last seconds", () => {
    const s = play([{ type: "USE_HINT" }], { ...createInitialState("playing"), timeLeft: 10 });
    expect(s.timeLeft).toBe(0);
    expect(s.status).toBe("lost");
  });
});

describe("save and load", () => {
  // A tiny in-memory localStorage, because tests run in Node.
  function mockStorage() {
    const store = new Map<string, string>();
    globalThis.localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
      key: () => null,
      length: 0,
    } as Storage;
    return store;
  }

  it("restores a saved game", () => {
    mockStorage();
    const s = play(WINNING_PATH.slice(0, 3));
    expect(saveGame("test", s)).toBe(true);
    const loaded = loadGame("test");
    expect(loaded?.inventory).toEqual(["uv-flashlight"]);
    expect(play([{ type: "LOAD", state: loaded! }], createInitialState()).solvedPuzzles).toEqual(["keypad"]);
  });

  it("treats a corrupted save as no save", () => {
    const store = mockStorage();
    store.set("test", "not json {{{");
    expect(loadGame("test")).toBeNull();
    store.set("test", JSON.stringify({ version: 1, state: { status: "hacked" } }));
    expect(loadGame("test")).toBeNull();
  });
});
