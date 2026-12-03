// ---------- IDs ----------
export type ItemId = "uv-flashlight" | "fuse";
export type ClueId = "desk-note" | "plaque-year" | "wire-order" | "door-code";
export type PuzzleId = "keypad" | "wires" | "door-switches";
export type FlagId = "power-on";
export type HotspotId =
  | "poster"
  | "plaque"
  | "desk"
  | "wall"
  | "cabinet"
  | "fuse-box"
  | "terminal"
  | "door";

  // ---------- Rules ----------
/**
 * A prerequisite. Something must be true before the player can interact.
 * `message` (optional) explains what's missing when THIS condition is the first one
 * not met; otherwise the hotspot's `lockedMessage` is shown.
 */
export type Condition = (
  | { type: "clue"; id: ClueId }
  | { type: "puzzle"; id: PuzzleId }
  | { type: "flag"; id: FlagId }
) & { message?: string };

/** What the player receives. */
export interface Reward {
  items?: ItemId[];
  clues?: ClueId[];
  flags?: FlagId[];
}

// ---------- Static game content ----------
/** A file in /public/art, e.g. "/art/items/fuse.webp". */
export type ArtPath = `/art/${string}`;

export interface Item {
  id: ItemId;
  name: string;
  icon: ArtPath; // image path, shown with next/image
  description: string;
}

export interface Clue {
  id: ClueId;
  title: string;
  text: string;
}

export type PuzzleKind = "keypad" | "wires" | "switches";

export interface Puzzle {
  id: PuzzleId;
  title: string;
  kind: PuzzleKind;
    answer: string;
  reward: Reward;
  successMessage: string;
  winsGame?: boolean;
}

/**
 * A decorative prop drawn over the room picture (no interaction).
 * x, y = TOP-LEFT corner and w = width, all in percent of the room; the height follows
 * the image's own aspect ratio. (Hotspots use their CENTER instead, see HotspotArea.)
 */
export type RoomProp = {
  id: string;
  src: string;
  x: number;
  y: number;
  w: number;
  /** "back" props are drawn first; "front" props on top of them. Both stay below the hotspots. */
  z?: "back" | "front";
  /** Mirror the image horizontally. */
  flip?: boolean;
};

/** Clickable area on the room picture, in percent of it (0–100). x, y = CENTER point. */
export interface HotspotArea {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Hotspot {
  id: HotspotId;
  name: string;
  position: HotspotArea; // where it sits on room-bg (tune with ?debug=hotspots)
  description: string;
  requires?: Condition[];   // all must be true to interact
  lockedMessage?: string;
  reveals?: Reward;         // given once, the first time you inspect it
  puzzleId?: PuzzleId;      // opens this puzzle
  acceptsItem?: {           // what happens when an item is used on it
    itemId: ItemId;
    consume: boolean;
    reward: Reward;
    message: string;
  };
}

/**
 * A hint the player can ask for. The game shows the first hint whose
 * `requires` are all met and whose `doneWhen` is not met yet,
 * so hints follow the player's progress.
 */
export interface Hint {
  text: string;
  requires?: Condition[]; // only offer this hint once these are all true
  doneWhen: Condition;    // stop offering it once this is true
}

// ---------- Runtime state ----------
export type GameStatus = "idle" | "playing" | "won" | "lost";
export type FeedbackType = "success" | "error" | "wrong" | "info"; // error = locked, wrong = bad answer/item

export interface Feedback {
  id: number; // goes up each time, so the UI knows it's a NEW message
  type: FeedbackType;
  message: string;
}

export interface GameState {
  status: GameStatus;
  timeLeft: number;           // seconds
  inventory: ItemId[];
  selectedItem: ItemId | null;
  clues: ClueId[];
  solvedPuzzles: PuzzleId[];
  flags: FlagId[];
  inspected: HotspotId[];     // one-time rewards already collected
  usedOn: HotspotId[];        // where an item was already used
  hintsUsed: number;
  revealedHints: string[];
  wrongAttempts: number;
feedback: Feedback | null;
}
// ---------- Actions ----------
export type GameAction =
  | { type: "START" }
  | { type: "INSPECT"; hotspotId: HotspotId }
  | { type: "SELECT_ITEM"; itemId: ItemId }
  | { type: "USE_ITEM_ON"; hotspotId: HotspotId }
  | { type: "SUBMIT_PUZZLE"; puzzleId: PuzzleId; answer: string }
  | { type: "USE_HINT" }
  | { type: "TICK"; seconds: number }
  | { type: "LOAD"; state: GameState }
  | { type: "RESTART" };
