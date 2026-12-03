// game/data.ts
import type {
  Clue, ClueId, Hint, Hotspot, HotspotId, Item, ItemId, Puzzle, PuzzleId,
} from "./type";
// ---------- Settings ----------
export const GAME_DURATION = 15 * 60; // seconds
export const MAX_HINTS = 3;
export const HINT_PENALTY = 30;       // seconds per hint
export const WRONG_ANSWER_PENALTY = 10; // seconds per wrong puzzle answer (makes brute-forcing costly)
export const LOW_TIME_WARNING = 2 * 60;

// ---------- Items ----------
export const ITEMS: Record<ItemId, Item> = {
  "uv-flashlight": {
    id: "uv-flashlight",
    name: "UV Flashlight",
    icon: "/art/items/uv-flashlight.webp",
    description: "A small ultraviolet torch. It shows invisible ink.",
  },
  fuse: {
    id: "fuse",
    name: "Spare Fuse",
    icon: "/art/items/fuse.webp",
    description: "A 30A replacement fuse. It's still in good condition.",
  },
};

// ---------- Clues ----------
export const CLUES: Record<ClueId, Clue> = {
  "desk-note": {
    id: "desk-note",
    title: "Sticky note",
    text: "\"Desk code = the year this station was founded.\"",
  },
  "plaque-year": {
    id: "plaque-year",
    title: "Brass plaque",
    text: "\"Research Station 9 — Founded 1987\"",
  },
  "wire-order": {
    id: "wire-order",
    title: "Invisible ink on the wall",
    text: "RED → 3   ·   BLUE → 1   ·   YELLOW → 2",
  },
  "door-code": {
    id: "door-code",
    title: "Terminal message",
    text: "EMERGENCY OVERRIDE: switches UP · DOWN · UP · UP",
  },
};


// ---------- Puzzles ----------
export const PUZZLES: Record<PuzzleId, Puzzle> = {
  keypad: {
    id: "keypad",
    title: "Desk Keypad",
    kind: "keypad",
answer: "1987",
    reward: { items: ["uv-flashlight"] },
    successMessage: "The drawer clicks open. You found a UV flashlight!",
  },
  wires: {
    id: "wires",
    title: "Wire Connection Panel",
    kind: "wires",
    answer: "red-3,blue-1,yellow-2", // the format the WirePanel will produce
    reward: { items: ["fuse"] },
    successMessage: "Sparks fly and the cabinet opens. You found a spare fuse!",
  },
  "door-switches": {
    id: "door-switches",
    title: "Door Override Switches",
    kind: "switches",
    answer: "1011", // UP DOWN UP UP (1 = up)
    reward: {},
    successMessage: "The door hisses open. You're free!",
    winsGame: true,
  },
};

// ---------- Hotspots ----------
// position: CENTER x, y and size w, h in percent of room-bg. Open the game with
// ?debug=hotspots to see the outlines over the picture and fine-tune these numbers.
export const HOTSPOTS: Hotspot[] = [
  {
    id: "poster",
    name: "Old Poster",
    position: { x: 15.2, y: 34.5, w: 14.7, h: 32.7 },
    description: "A faded safety poster. One corner is peeling. Behind it you find a sticky note.",
    reveals: { clues: ["desk-note"] },
  },
  {
    id: "plaque",
    name: "Brass Plaque",
    position: { x: 30, y: 21.2, w: 8.2, h: 8.3 },
    description: "A dusty plaque is screwed into the wall.",
    reveals: { clues: ["plaque-year"] },
  },
  {
    id: "desk",
    name: "Locked Desk",
    position: { x: 21.7, y: 74.3, w: 38.6, h: 32.1 },
    description: "The top drawer has a 4-digit keypad lock.",
    requires: [
      { type: "clue", id: "desk-note" },
      {
        type: "clue",
        id: "plaque-year",
        message: "The note says the code is the year the station was founded. Where would that be written?",
      },
    ],
    lockedMessage: "A keypad lock. You have no idea what the code is… yet.",
    puzzleId: "keypad",
  },
  {
    id: "wall",
    name: "Clean Wall",
    position: { x: 49.5, y: 35.3, w: 19.4, h: 29.2 },
    description: "This part of the wall is suspiciously clean, as if someone wrote on it and wiped it.",
    acceptsItem: {
      itemId: "uv-flashlight",
      consume: false,
      reward: { clues: ["wire-order"] },
      message: "Glowing letters appear under the UV light!",
    },
  },
  {
    id: "cabinet",
    name: "Wiring Cabinet",
    position: { x: 52.3, y: 71.3, w: 15.4, h: 31.3 },
    description: "Three loose wires and three numbered terminals.",
    requires: [{ type: "clue", id: "wire-order" }],
    lockedMessage: "Loose wires everywhere. Connecting them randomly could be dangerous.",
    puzzleId: "wires",
  },
  {
    id: "fuse-box",
    name: "Fuse Box",
    position: { x: 66.2, y: 42.3, w: 8.3, h: 19.7 },
    description: "The main fuse is burnt out. The station has no power.",
    acceptsItem: {
      itemId: "fuse",
      consume: true,
      reward: { flags: ["power-on"] },
      message: "You replace the fuse. The lights flicker on!",
    },
  },
  {
    id: "terminal",
    name: "Computer Terminal",
    position: { x: 78.6, y: 27.9, w: 12.3, h: 23.9 },
    description: "The terminal boots up and shows a message.",
    requires: [{ type: "flag", id: "power-on" }],
    lockedMessage: "The screen is dead. There's no power.",
    reveals: { clues: ["door-code"] },
  },
  {
    id: "door",
    name: "Exit Door",
    position: { x: 93.7, y: 52.7, w: 12.6, h: 79.7 },
    description: "A heavy blast door with four override switches.",
    requires: [
      { type: "flag", id: "power-on" },
      {
        type: "clue",
        id: "door-code",
        message: "The switch panel lights up, but you don't know the override code. Maybe a computer shows it.",
      },
    ],
    lockedMessage: "The door panel is dark. It needs power.",
    puzzleId: "door-switches",
  },
];

/** Quick lookup: HOTSPOTS_BY_ID["desk"] */
export const HOTSPOTS_BY_ID = Object.fromEntries(
  HOTSPOTS.map((h) => [h.id, h]),
) as Record<HotspotId, Hotspot>;
// ---------- Hints (in order) ----------
export const HINTS: Hint[] = [
  { text: "The poster's corner is peeling. Look behind it.", doneWhen: { type: "clue", id: "desk-note" } },
  { text: "The note mentions a year. Check the plaque, then the desk.", doneWhen: { type: "puzzle", id: "keypad" } },
  { text: "Select the UV flashlight, then click the clean wall.", doneWhen: { type: "clue", id: "wire-order" } },
  { text: "Match each wire color to the number written on the wall.", doneWhen: { type: "puzzle", id: "wires" } },
  { text: "Select the fuse, then click the fuse box.", doneWhen: { type: "flag", id: "power-on" } },
{ text: "Now that there's power, check the terminal.", doneWhen: { type: "clue", id: "door-code" } },
  { text: "Set the door switches to match the terminal message.", doneWhen: { type: "puzzle", id: "door-switches" } },
];
