// components/game/Room.tsx
"use client";
import { useState } from "react";
import { GAME_DURATION, HOTSPOTS, ITEMS } from "@/game/data";
import { useGame } from "@/game/GameContext";
import { meetsAll } from "@/game/rules";
import type { GameState, Hotspot as HotspotData, HotspotId } from "@/game/type";
import { Hotspot, type SceneBox } from "./Hotspot";
import { HotspotDialog } from "./HotspotDialog";
import { DOOR_BOX, RoomScene } from "./RoomScene";

/** The scene is drawn in a 1000 x 560 box (see RoomScene). */
const SCENE_W = 1000;
const SCENE_H = 560;

/** Turn scene units (x0, y0) → (x1, y1) into % of the room, for the clickable buttons. */
function box(x0: number, y0: number, x1: number, y1: number, label?: SceneBox["label"]): SceneBox {
  return {
    left: (x0 / SCENE_W) * 100,
    top: (y0 / SCENE_H) * 100,
    width: ((x1 - x0) / SCENE_W) * 100,
    height: ((y1 - y0) / SCENE_H) * 100,
    label,
  };
}

/**
 * Clickable area over each object in the drawing.
 * Wall objects all end at y = 208, so their name tags sit on one line.
 * Floor objects all end at y = 458, so their tags sit on a second line.
 */
const SCENE: Record<HotspotId, SceneBox> = {
  poster: box(174, 80, 266, 208),
  plaque: box(714, 146, 824, 208),
  wall: box(451, 74, 579, 208),
  "fuse-box": box(611, 96, 691, 208),
  terminal: box(181, 234, 281, 322), // the monitor on the desk
  desk: box(286, 335, 412, 458), // the drawer with the keypad
  cabinet: box(597, 266, 706, 458),
  // The door is on the slanted right wall; its tag goes inside, near the bottom.
  door: box(DOOR_BOX.x0 - 4, DOOR_BOX.y0 - 4, DOOR_BOX.x1 + 4, DOOR_BOX.y1, "inside"),
};

/** Visual state derived from the game state (nothing new is stored). */
function objectView(state: GameState, h: HotspotData) {
  const solved = h.puzzleId ? state.solvedPuzzles.includes(h.puzzleId) : false;
  const used = state.usedOn.includes(h.id);
  const done = solved || used || state.inspected.includes(h.id);
  return { solved, used, done };
}

/** The room scene. Decides what a click on an object does. */
export function Room() {
  const { state, dispatch } = useGame();
  const [openId, setOpenId] = useState<HotspotId | null>(null); // which dialog is open
  const usingItem = state.selectedItem ? ITEMS[state.selectedItem].name : null;

  const handleClick = (hotspot: HotspotData) => {
    // If an item is selected, try to use it here.
    if (state.selectedItem) {
      dispatch({ type: "USE_ITEM_ON", hotspotId: hotspot.id });
      return;
    }
    // Otherwise inspect. The reducer gives the "locked" feedback.
    dispatch({ type: "INSPECT", hotspotId: hotspot.id });
    if (meetsAll(state, hotspot.requires)) setOpenId(hotspot.id);
  };

  return (
    <section
      aria-label="Laboratory room"
      className="@container relative aspect-[1000/560] w-full overflow-hidden rounded-board bg-night-900 shadow-board ring-1 ring-night-700"
    >
      {/* The picture: walls, decoration and every object, drawn for the current game state */}
      <RoomScene
        powerOn={state.flags.includes("power-on")}
        wallRevealed={state.usedOn.includes("wall")}
        deskOpen={state.solvedPuzzles.includes("keypad")}
        wiresDone={state.solvedPuzzles.includes("wires")}
        oxygen={state.timeLeft / GAME_DURATION}
      />

      {/* Invisible buttons on top of the picture, with name tags and badges */}
      {HOTSPOTS.map((h) => (
        <Hotspot
          key={h.id}
          hotspot={h}
          box={SCENE[h.id]}
          locked={!meetsAll(state, h.requires)}
          done={objectView(state, h).done}
          usingItem={usingItem}
          onClick={() => handleClick(h)}
        />
      ))}

      <HotspotDialog hotspotId={openId} onClose={() => setOpenId(null)} />
    </section>
  );
}
