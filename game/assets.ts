// game/assets.ts
// ============================================================
// The files the loading screen preloads before the landing page.
// Data only: the loading logic lives in hooks/useAssetLoader.ts.
// ============================================================
import { ART } from "./art";
import { propSizes, ROOM_PROPS } from "./props";

/** `sizes` for the landing hero (shared with StartScreen.tsx so the preload matches): 75% wide from 1024px. */
export const LANDING_IMAGE_SIZES = "(min-width: 1024px) 75vw, 100vw";

/** `sizes` for the room picture (shared with Room.tsx so the preload matches). */
export const ROOM_IMAGE_SIZES = "(min-width: 1024px) 860px, (min-width: 768px) 100vw, 720px";

export type AssetKind = "image" | "audio" | "font";

export interface Asset {
  kind: AssetKind;
  /**
   * image / audio: a URL, e.g. "/images/room.jpg" (files in /public).
   * font: a CSS font shorthand, e.g. "700 1em 'My Font'" (for @font-face fonts).
   */
  src: string;
  /** How much this file counts toward the progress bar. Default 1. Give big files more. */
  weight?: number;
  /** A missing optional file counts as loaded (the UI shows a placeholder instead). */
  optional?: boolean;
  /**
   * image only: preload it the way next/image will request it (same srcset),
   * so the screen shows it instantly. Pass the same `sizes` as the <ArtImage>.
   */
  nextImageSizes?: string;
}

/**
 * Add real game files here and they'll be preloaded with real progress.
 * Example:
 *   { kind: "image", src: "/images/room.jpg", weight: 3 },
 *   { kind: "audio", src: "/sounds/unlock.mp3" },
 *
 * Fonts loaded with next/font (in app/layout.tsx) are waited for automatically.
 */
export const GAME_ASSETS: Asset[] = [
  // Artwork for the next screens (landing page, room). Optional: a missing file never blocks the game.
  { kind: "image", src: ART.landing.src, nextImageSizes: LANDING_IMAGE_SIZES, optional: true, weight: 2 },
  { kind: "image", src: ART.room.src, nextImageSizes: ROOM_IMAGE_SIZES, optional: true, weight: 2 },
  // Decorative room props, same URLs as <RoomProps> requests (missing files are skipped).
  ...ROOM_PROPS.map((prop): Asset => ({ kind: "image", src: prop.src, nextImageSizes: propSizes(prop.w), optional: true })),
];

/**
 * The list to load for one attempt.
 * Add `?failLoad` to the URL to make the FIRST attempt fail on purpose,
 * so you can test the error message and the Retry button.
 * Only call this in the browser (it reads window.location).
 */
export function getLoadManifest(attempt: number): Asset[] {
  const forceFail = attempt === 0 && new URLSearchParams(window.location.search).has("failLoad");
  return forceFail ? [...GAME_ASSETS, { kind: "image", src: "/__missing-asset__.png" }] : GAME_ASSETS;
}
