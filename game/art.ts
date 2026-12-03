// game/art.ts
// ============================================================
// Artwork slots. Each one is a file in /public/art. Missing files
// show a styled placeholder (see components/ArtImage.tsx), so the
// game never breaks while art is still being made.
// Regenerate the files from the source PNGs: node scripts/prepare-art.mjs
// ============================================================
import type { ArtPath, Item } from "./type";

export interface ArtSlot {
  src: ArtPath;
  width: number;
  height: number;
  /** Shown in the placeholder while the file is missing. */
  slot: string;
}

const slot = (file: string, width = 1920, height = 1080): ArtSlot => ({
  src: `/art/${file}`,
  width,
  height,
  slot: file,
});

export const ART = {
  /** Loading screen. Character seen from behind, on the left. */
  loading: slot("loading-bg.webp"),
  /** Landing page. Character with a flashlight on the right; the left stays dark for text. */
  landing: slot("landing-hero.webp"),
  /** Game screen. 16:9 room with no text or UI. Hotspot positions in game/data.ts match this picture. */
  room: slot("room-bg.webp"),
  /** Wire puzzle modal. Panel frame and background only; the wires are drawn in code. */
  wireFrame: slot("puzzle-wire-frame.webp", 1600, 900),
  /** Success screen. Character escaping into daylight. */
  success: slot("success-bg.webp"),
  /** Failure screen. Dark red scene. */
  failure: slot("failure-bg.webp"),
} satisfies Record<string, ArtSlot>;

/** Inventory icon for an item: its `icon` path in game/data.ts (transparent, 512 × 512). */
export function itemArt(item: Item): ArtSlot {
  return { src: item.icon, width: 512, height: 512, slot: item.icon.replace("/art/", "") };
}
