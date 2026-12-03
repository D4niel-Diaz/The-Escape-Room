// game/props.ts
// ============================================================
// Decorative props placed over the room picture (room-bg.webp).
// Pure decoration: no game logic, no interaction, drawn below every hotspot.
//
//   x, y = TOP-LEFT corner, in % of the room
//   w    = width in % of the room (height follows the image's aspect ratio)
//   z    = "back" (default) or "front": order among the props only
//   flip = mirror horizontally
//
// Fine-tune with ?debug=props in the URL (dashed outlines + ids over the room).
// A file that doesn't exist is skipped, never requested.
// ============================================================
import type { RoomProp } from "./type";

/** The files currently live in public/art/items with descriptive names. */
const DIR = "/art/items";

export const ROOM_PROPS: RoomProp[] = [
  // Wall
  { id: "wall-clock", src: `${DIR}/Cracked Industrial Clock Face.png`, x: 35.7, y: 10, w: 4 }, // right of the brass plaque
  { id: "first-aid", src: `${DIR}/Worn Metal First-Aid Cabinet.png`, x: 26.4, y: 32, w: 6.2 }, // under the brass plaque
  { id: "oxygen-tanks", src: `${DIR}/Paired Weathered Oxygen Tanks.png`, x: 73.3, y: 45, w: 6.6 }, // right of the pipes, under the terminal
  // Desk
  { id: "mug-papers", src: `${DIR}/Stylized Mug and Scattered Papers.png`, x: 10.3, y: 54, w: 13, z: "front" }, // left side of the desk
  { id: "desk-lamp", src: `${DIR}/Worn Industrial Adjustable Desk Lamp.png`, x: 29.5, y: 47, w: 4.4, z: "front" }, // right side, near the drawers
  // Floor
  { id: "crates", src: `${DIR}/Cyberpunk Stacked Cargo Crates.png`, x: 6.4, y: 69.5, w: 10 }, // under the left side of the desk
  { id: "plant", src: `${DIR}/Wilted Plant in a Cracked Pot.png`, x: 41.2, y: 78, w: 3.6 }, // between the desk and the cabinet
  { id: "fire-extinguisher", src: `${DIR}/Worn Red Fire Extinguisher Asset.png`, x: 80.6, y: 73, w: 2.6 }, // left of the exit door
  { id: "cables", src: `${DIR}/Coiled Cables with Exposed Wires.png`, x: 39, y: 91, w: 14, z: "front" }, // in front of the cabinet
];

/**
 * `sizes` for one prop: its share of the room. The room is ~80vw wide on desktop,
 * almost full width on tablets, and at least 720px on phones (it scrolls sideways).
 */
export function propSizes(w: number): string {
  return `(min-width: 1024px) ${Math.ceil(w * 0.8)}vw, (min-width: 768px) ${Math.ceil(w)}vw, ${Math.ceil(w * 7.2)}px`;
}
